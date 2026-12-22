import { supabase } from './supabaseClient';

/** Calls a Supabase Edge Function and unwraps its `{ data, error }` envelope. */
export const edgeRes = async (functionName: string, payload: Record<string, unknown> = {}) => {
  const { data, error } = await supabase.functions.invoke(functionName, {
    body: payload
  });
  if (error) throw new Error(error.message);
  if (data?.error) throw new Error(data.error);
  return (data?.data !== undefined ? data.data : data);
};
