create database encurtadorLinks;
use encurtadorLinks;

create table links (
id int auto_increment primary key,
codigo varchar(20) not null unique,
url_original text not null,
criado_em timestamp default current_timestamp
);

select * from links;
