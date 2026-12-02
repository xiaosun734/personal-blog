alter table public.articles
  add column if not exists deleted_at timestamptz default null;

create index if not exists idx_articles_active
  on public.articles(id)
  where deleted_at is null;

-- 软删除“测试文章”（ID: 6），保留数据、评论和原始链接。
update public.articles
set deleted_at = now()
where id = 6
  and title = '测试文章'
  and deleted_at is null;
