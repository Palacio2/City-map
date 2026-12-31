import { test } from 'node:test';
import assert from 'node:assert/strict';
import { visibleFields, visiblePois } from '../functions/_shared/fieldAccess.ts';
const guest={isGuest:true,isRealtor:false};
const member={isGuest:false,isRealtor:false};
const fields=[{field_code:'schools_count',ui_group:'education',is_active:true,is_premium:true,is_realtor_only:false}];
test('tuple POIs preserve the parser contract but still hide account-only fields from guests',()=>{
  const points=[[52,21,'schools','parser']];
  assert.deepEqual(visiblePois(points,fields,guest),[]);
  assert.deepEqual(visiblePois(points,fields,member),points);
  assert.deepEqual(visiblePois([[100,21,'schools']],fields,member),[]);
});
test('derived rating requires all configured input fields to be readable',()=>{
  const data={education_rating:8.5,unknown_rating:10};
  assert.deepEqual(visibleFields(data,fields,guest),{});
  assert.deepEqual(visibleFields(data,fields,member),{education_rating:8.5});
  assert.deepEqual(visibleFields(data,[{...fields[0],is_active:false}],member),{});
  assert.deepEqual(visibleFields(data,[],member),{});
});
