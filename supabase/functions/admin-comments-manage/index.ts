import { verifyAdminUser, corsHeaders } from "../_shared/auth.ts";
import { collectPages } from "../_shared/pagination.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { supabaseAdmin, isSuperAdmin, assignedCities, hasTab } = await verifyAdminUser(req);

    // Parse request body
    const reqBodyText = await req.text();
    const reqBody = reqBodyText ? JSON.parse(reqBodyText) : {};
    const action = reqBody.action;
    const payload = reqBody.payload || {};

    if (!hasTab("comments")) {
        throw new Error("Forbidden: missing comments tab access");
    }

    let responseData = null;

    // Moderators may only act on comments in the cities assigned to them.
    const requireCommentInScope = async (id: string) => {
      if (isSuperAdmin) return;
      const { data, error } = await supabaseAdmin
        .from("district_comments")
        .select("districts (city_id)")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      const district = Array.isArray(data?.districts) ? data.districts[0] : data?.districts;
      if (!district?.city_id || !assignedCities.includes(district.city_id)) {
        throw new Error("Forbidden: comment outside assigned cities");
      }
    };

    switch (action) {
      case "getComments":
        if (!isSuperAdmin && assignedCities.length === 0) {
          responseData = [];
          break;
        }
        responseData = await collectPages<any>(async (offset, size) => {
          let query = supabaseAdmin
            .from("district_comments")
            .select(isSuperAdmin ? "*, districts (city_id)" : "*, districts!inner (city_id)");
          if (!isSuperAdmin) query = query.in("districts.city_id", assignedCities);
          const { data, error } = await query
            .order("created_at", { ascending: false })
            .order("id")
            .range(offset, offset + size - 1);
          if (error) throw error;
          return data ?? [];
        });
        break;

      case "hideComment":
        if (!hasTab("comments.hide")) {
            throw new Error("Forbidden: missing comments.hide permission");
        }
        if (!payload.id) throw new Error("Missing comment id");
        await requireCommentInScope(payload.id);
        const { error: hideErr } = await supabaseAdmin
            .from("district_comments")
            .update({ is_hidden: payload.isHidden })
            .eq("id", payload.id);
        if (hideErr) throw hideErr;
        responseData = { success: true };
        break;

      case "deleteComment":
        if (!hasTab("comments.delete")) {
            throw new Error("Forbidden: missing comments.delete permission");
        }
        if (!payload.id) throw new Error("Missing comment id");
        await requireCommentInScope(payload.id);
        const { error: deleteErr } = await supabaseAdmin
            .from("district_comments")
            .delete()
            .eq("id", payload.id);
        if (deleteErr) throw deleteErr;
        responseData = { success: true };
        break;

      default:
        throw new Error(`Unknown action: ${action}`);
    }

    return new Response(JSON.stringify({ data: responseData }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error: any) {
    console.error("Function error:", error);
    return new Response(JSON.stringify({ error: error?.message || "Server Error" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }
});
