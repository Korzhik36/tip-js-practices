// A pair of writes is atomic: a failed second operation reverses the first.
export async function withTransaction(pool,operation){
  const client=await pool.connect();
  try{
    await client.query('BEGIN');
    const result=await operation(client);
    await client.query('COMMIT');
    return result;
  }catch(error){
    try{await client.query('ROLLBACK');}catch(rollbackError){error.rollbackFailure=rollbackError.code??'ROLLBACK_FAILED';}
    throw error;
  }finally{client.release();}
}
