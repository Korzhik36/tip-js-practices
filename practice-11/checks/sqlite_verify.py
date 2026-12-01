"""Дополнительная локальная проверка Q2/варианта 6 в SQLite.
НЕ заменяет проверку DDL PostgreSQL (identity, ILIKE, SQLSTATE).
"""
import sqlite3
con=sqlite3.connect(':memory:')
con.execute('CREATE TABLE categories (id INTEGER PRIMARY KEY,name TEXT NOT NULL)')
con.execute('CREATE TABLE tasks (id INTEGER PRIMARY KEY,title TEXT NOT NULL,completed INTEGER NOT NULL,priority TEXT,category_id INTEGER)')
categories=[(1,'Учёба'),(2,'Проект'),(3,'Организация')]
raw=[(1,'Изучить функции',1,'medium',1),(4,'Подготовить модель задач',0,'high',2),
(7,'Проверить методы массивов',0,'low',1),(10,'Оформить README',1,'medium',3),
(13,'Разобрать Promise',0,'high',1),(16,'Проверить учебный API',1,'high',2),
(19,'Описать контракт запросов',0,'medium',3),(22,'Подготовить демонстрацию',0,'low',2),
(25,'Исправить обработку ошибок',1,'high',2),(28,'Добавить фильтры API',0,'medium',2),
(31,'Сверить отчёт',1,'low',3),(34,'Провести рефакторинг клиента',0,'high',2)]
con.executemany('INSERT INTO categories VALUES (?,?)',categories)
con.executemany('INSERT INTO tasks VALUES (?,?,?,?,?)',raw)
q="SELECT id,title,completed,priority,category_id FROM tasks WHERE completed=0 AND priority='high' ORDER BY id"
rows=con.execute(q).fetchall()
assert [x[0] for x in rows]==[4,13,34]
print('SQLite: дополнительная проверка SELECT (PostgreSQL DDL здесь не запускался)')
print('id | title                              | completed | priority | category_id')
for id,title,complete,priority,cat in rows:
 print(f'{id:2} | {title:<34} | {complete:^9} | {priority:<8} | {cat}')
variant=con.execute("SELECT id FROM tasks WHERE completed=0 AND category_id=2 AND priority<>'low' ORDER BY id").fetchall()
assert [x[0] for x in variant]==[4,28,34]
print('Вариант 6: ids', [x[0] for x in variant]);print('PASS: проверены SQL SELECT и вариант №6 (SQLite)')
