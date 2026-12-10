-- Thai Taaras media bucket (optional — skip if you reuse an existing bucket via VITE_STORAGE_BUCKET)

insert into storage.buckets (id, name, public)
values ('thai-taaras-media', 'thai-taaras-media', true)
on conflict (id) do update set public = true;