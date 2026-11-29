-- Add optional extra photos without changing any existing cover image.
-- Apply before deploying the gallery application code.
begin;
alter table public.products
 add column gallery_urls text[] not null default '{}',
 add constraint products_gallery_limit check (cardinality(gallery_urls) <= 2 and (cardinality(gallery_urls) = 0 or image_url is not null));
commit;
