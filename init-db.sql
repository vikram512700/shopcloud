create table if not exists bootstrap_marker (
  id serial primary key,
  created_at timestamp not null default current_timestamp,
  description text not null
);

insert into bootstrap_marker (description)
values ('ShopCloud local bootstrap ready');

