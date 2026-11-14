export const GALERI_SCHEMAS = Object.freeze({
 users:{required:['email','password_hash','status','role'],fields:{email:'string',password_hash:'string',status:'string',role:'string'},unique:[['email']],checks:[{name:'role',test:r=>['member','editor','admin'].includes(r.role)},{name:'status',test:r=>['active','suspended','pending'].includes(r.status)}]},
 profiles:{required:['user_id','display_name'],fields:{user_id:'string',display_name:'string',timezone:'string'},unique:[['user_id']],foreignKeys:[{field:'user_id',collection:'users'}]},
 sessions:{required:['user_id','token_hash','expires_at'],fields:{user_id:'string',token_hash:'string',expires_at:'string'},unique:[['token_hash']],foreignKeys:[{field:'user_id',collection:'users'}]},
 folders:{required:['user_id','name'],fields:{user_id:'string',name:'string',parent_id:'string'},foreignKeys:[{field:'user_id',collection:'users'},{field:'parent_id',collection:'folders'}]},
 files:{required:['user_id','original_name','storage_key','size_bytes'],fields:{user_id:'string',original_name:'string',storage_key:'string',size_bytes:'number'},unique:[['storage_key']],foreignKeys:[{field:'user_id',collection:'users'},{field:'folder_id',collection:'folders'}],checks:[{name:'nonnegative-size',test:r=>Number.isSafeInteger(r.size_bytes)&&r.size_bytes>=0}]},
 storage_quotas:{required:['user_id','quota_bytes','used_bytes'],fields:{user_id:'string',quota_bytes:'number',used_bytes:'number'},unique:[['user_id']],foreignKeys:[{field:'user_id',collection:'users'}],checks:[{name:'quota-bounds',test:r=>Number.isSafeInteger(r.quota_bytes)&&Number.isSafeInteger(r.used_bytes)&&r.quota_bytes>=0&&r.used_bytes>=0&&r.used_bytes<=r.quota_bytes}]},
 media:{required:['owner_id','title','status','storage_key','size_bytes'],fields:{owner_id:'string',title:'string',status:'string',storage_key:'string',size_bytes:'number'},unique:[['storage_key']],foreignKeys:[{field:'owner_id',collection:'users'}],checks:[{name:'media-status',test:r=>['draft','review','published','archived'].includes(r.status)},{name:'positive-size',test:r=>Number.isSafeInteger(r.size_bytes)&&r.size_bytes>0}]},
 audit_events:{required:['event_type','created_at'],fields:{event_type:'string',created_at:'string',user_id:'string'},foreignKeys:[{field:'user_id',collection:'users'}]}
});
export const GALERI_INDEXES = Object.freeze({
 users:[{name:'users_email_unique',fields:['email'],unique:true}],
 sessions:[{name:'sessions_token_hash_unique',fields:['token_hash'],unique:true},{name:'sessions_user',fields:['user_id']}],
 files:[{name:'files_storage_key_unique',fields:['storage_key'],unique:true},{name:'files_owner_created',fields:['user_id','created_at']}],
 media:[{name:'media_storage_key_unique',fields:['storage_key'],unique:true},{name:'media_owner_status',fields:['owner_id','status']}],
 audit_events:[{name:'audit_created',fields:['created_at']}]
});
