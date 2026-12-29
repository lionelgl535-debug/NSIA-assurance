import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
export function db(){
 const sqlite=new DatabaseSync(':memory:');
 for(const migration of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())sqlite.exec(readFileSync('drizzle/'+migration,'utf8'));
 return {
  prepare(sql){
   const stmt=sqlite.prepare(sql);
   let params=[];
   return {bind(...args){params=args;return this},all(){return {results:stmt.all(...params)}},first(){return stmt.get(...params)??null},run(){return stmt.run(...params)}};
  },
  batch(list){sqlite.exec('BEGIN');try{const rows=list.map(s=>s.run());sqlite.exec('COMMIT');return rows}catch(e){sqlite.exec('ROLLBACK');throw e}}
 };
}
