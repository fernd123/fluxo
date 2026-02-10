import app from './app';

/**
 * oracle client
 */
const oracledb = require('oracledb');
const FLUXO_ORACLE_CLIENT = require('../config/oracle-config.js').FLUXO_ORACLE_CLIENT;

interface IError extends Error{
    status?: any;
}

const PORT = 8666;

// catch 404 and forward to error handler
app.use(function(req, res, next) {
    let err: IError = new Error();
    err.status = 404;
    err.message = 'Not Found';
    next(err);
});
/*
SELECT * FROM corriente_alterna WHERE (dispositivo = 'Atomizador1' AND time > 1641087600000000000 AND time < 1641091200000000000) OR (dispositivo = 'Atomizador 2' AND time > 1641087600000000000 AND time <1641091200000000000)
*/
// error handler
app.use(function(err: IError, req, res, next) {
    // set locals, only providing error in development
    res.message = err.message;
    res.error = err;

    // render the error page
    res.status(err.status || 500);
    res.status(err.status).json(err);
});

app.listen(PORT, '0.0.0.0', () => {
    console.log('\n\x1b[34m=====\x1b[0m Server start on port \x1b[32m[8666] \x1b[0m \x1b[34m=====\x1b[0m\n');
});

/**
 * Oracle client 
 */
try {
    oracledb.initOracleClient({libDir: FLUXO_ORACLE_CLIENT});
  } catch (err) {

    console.log('Para usar Oracle debes instalar instant_client y especificar la ruta en el archivo de configuración');
    console.error(err);
  }
