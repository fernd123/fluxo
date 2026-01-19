import { createConnection, Connection as SqlConnection } from 'mysql';
import { InfluxBuilderService } from "../../query-builder/qb-systems/influx-builder.service";
import { AbstractConnection } from "../abstract-connection";
import { AggregationTypes } from "../../../module/global/model/aggregation-types";
import formatDate from '../../../services/date-format/date-format.service';

const util = require('util');
const Influx = require('influx');


export class InfluxConnection extends AbstractConnection {
    GetDefaultSchema(): string {
        return null;
    }
    private queryBuilder: InfluxBuilderService;
    private AggTypes: AggregationTypes;

    async getclient() {
        return createConnection(this.config);
    }

    async tryConnection(): Promise<any> {
        try {
            return new Promise((resolve, reject) => {
                this.client = new Influx.InfluxDB({
                    host: this.config.host,
                    database: this.config.database,
                    username: this.config.username,
                    password: this.config.password,
                    port: this.config.port
                });

                console.log('\x1b[32m%s\x1b[0m', 'Connecting to Influx database...\n');

                this.client.getDatabaseNames()
                    .then(names => {
                        if (names.includes(this.config.database)) {
                            this.itsConnected();
                            return resolve(this.client);
                        } else {
                            return resolve(this.client);
                        }
                    }).catch(err => {
                        return reject(err);
                    })
            });
        } catch (err) {
            throw err;
        }
    }

    sqlQuery(query: string, filters: any[], filterMarks: string[]): string {

        //Get cols present in filters
        const colsInFilters = [];

        filters.forEach((filter, i) => {
            let col = filter.type === 'in' ?
                filter.string.slice(filter.string.indexOf('.') + 1, filter.string.indexOf(' in ')).replace(/`/g, '') :
                filter.string.slice(filter.string.indexOf('.') + 1, filter.string.indexOf('between')).replace(/`/g, '');
            colsInFilters.push({ col: col, index: i });
        });

        filterMarks.forEach((mark, i) => {

            let subs = mark.split('').slice(filterMarks[0].indexOf('{') + 1, mark.indexOf('}') - mark.indexOf('$')).join('');
            let col = subs.slice(subs.indexOf('.') + 1);
            let arr = [];

            if (!colsInFilters.map(f => f.col.toUpperCase().trim()).includes(col.toUpperCase().trim())) {

                arr.push(`${subs} like '%'`);

            } else {
                const index = colsInFilters.filter(f => f.col.toUpperCase().trim() === col.toUpperCase().trim()).map(f => f.index)[0];
                arr = filters[index].string.split(' ');
                arr[0] = subs;
            }
            query = query.replace(mark, arr.join(' '));
        });

        return query;
    }

    async generateDataModel(optimize: number, filter: string, name: string): Promise<any> {
        try {
            let tablesObj = null;
            const tableNames = [];
            this.client = new Influx.InfluxDB({
                host: this.config.host,
                database: this.config.database,
                username: this.config.username,
                password: this.config.password,
                port: this.config.port
            });
            const schema = this.config.database;
            let tables = [];


            // Ejecuta la consulta SHOW SERIES
            await this.client.query(`SHOW MEASUREMENTS ON ${schema}`)
                .then(async results => {
                    // Procesa los resultados
                    results.forEach(r => {
                        let tableName = r['name'];
                        tableNames.push(tableName);
                    });

                    for (let i = 0; i < tableNames.length; i++) {
                        // Recorre las medidas y obtén los nombres de las etiquetas
                        await this.client.query(`SHOW TAG KEYS ON ${schema} FROM "${tableNames[i]}"`)
                            .then(async tagsResult => {
                                tagsResult = tagsResult.map(tag => { return tag.tagKey });
                                let new_table = await this.setTable(tableNames[i], tagsResult);
                                tables.push(new_table);
                                // Agrega los nombres de las etiquetas a la medida
                            });
                    }

                    for (let i = 0; i < tables.length; i++) {
                        for (let j = 0; j < tables[i].columns.length; j++) {
                            tables[i].columns[j] = this.setColumns(tables[i].columns[j], tables[i].tableCount);
                        }
                        // anyadimos el time
                        tables[i].columns[tables[i].columns.length] = this.setColumns('time', tables[i].tableCount);
                    }

                    /**Return datamodel with foreign-keys-relations if exists or custom relations if not */
                    const table = await this.setRelations(tables);
                    tablesObj = table;
                })
                .catch(error => {
                    // Maneja el error
                    console.error(error);
                });

            return tablesObj;

        } catch (err) {
            throw err;
        }
    }

    async execQuery(query: string): Promise<any> {
        try {
            this.client.query = util.promisify(this.client.query);
            const rows = await this.client.query(query);
            this.client.end();
            return rows;
        } catch (err) {
            console.log(err);
            throw err;
        }
    }

    async execQueryNoSql(query: any, dataModel: any, user: any, isFilter = false): Promise<any> {
        let result = [];
        try {
            this.client = new Influx.InfluxDB({
                host: this.config.host,
                database: this.config.database,
                username: this.config.username,
                password: this.config.password,
                port: this.config.port
            });
            if (!isFilter) {
                let concatValue1 = null;
                let concatValue2 = null;
                if (query.toLowerCase().includes("concat")) {
                    const regex = /concat\((\".+?\")\s*,\s*(\".+?\")\)/; // expresión regular para extraer los valores
                    const matches = query.match(regex); // buscar las coincidencias en la cadena
                    if (matches) {
                        concatValue1 = matches[1].replace(/"/g, ''); // quitar las comillas dobles del valor
                        concatValue2 = matches[2].replace(/"/g, ''); // quitar las comillas dobles del valor
                        console.log(concatValue1, concatValue2); // imprimir los valores encontrados
                        query = query.replace(`concat(${concatValue1}, ${concatValue2})`, `${concatValue1}, ${concatValue2}`);
                        query = query.replace(`concat("${concatValue1}", "${concatValue2}")`, `"${concatValue1}", "${concatValue2}"`);
                        query = query.replace(`CONCAT(${concatValue1}, ${concatValue2})`, `${concatValue1}, ${concatValue2}`);
                        query = query.replace(`CONCAT("${concatValue1}", "${concatValue2}")`, `"${concatValue1}", "${concatValue2}"`);

                    } else {
                        console.log('No se encontraron coincidencias');
                    }
                }

                //query += " | table"; // Modo tabla
                result = await this.client.query(query);

                // Juntar los valores
                if (concatValue1 != null && concatValue2 != null && result.length > 0) {
                    result = result.map(element => {
                        let nuevoJson = {}
                        Object.keys(element).map((key) => {
                            if (key === concatValue1) {
                                nuevoJson[concatValue1] = `${element[concatValue1]} - ${element[concatValue2]}`;
                            } else if (element[key] instanceof Date && !isNaN(element[key])) { // Devolver fecha con formato legible
                                return nuevoJson[key] = formatDate(new Date(element[key]));
                            } else if (key !== concatValue1 && key !== concatValue2) {
                                return nuevoJson[key] = element[key];
                            }
                        });
                        return nuevoJson;
                    });
                }

                result.sort(function (a, b) {
                    return new Date(a.time).getTime() - new Date(b.time).getTime();
                });

                result = result.map(val => {
                    if(!query.toLowerCase().includes('time')){
                        delete val.time;
                    }
                    return val;
                });

            } else {
                // Con esto en influx buscamos todos los valores de un tag
                const queryTags = `SHOW TAG VALUES FROM ${query[0].table_id} WITH KEY = ${query[0].column_name}`;
                result = await this.client.query(queryTags);
                result = result.map(element => {
                    let resultArray = [];
                    Object.keys(element).map((key) => {
                            return resultArray.push(element.value);
                    });
                    return resultArray;
                });
            }
        } catch (err) {
            console.log(err);
            throw err;
        }
        return result;
    }

    async getQueryBuilded(queryData: any, dataModel: any, user: any) {
        this.queryBuilder = new InfluxBuilderService(queryData, dataModel, user);
        return this.queryBuilder.builder();
    }

    BuildSqlQuery(queryData: any, dataModel: any, user: any) {
        this.queryBuilder = new InfluxBuilderService(queryData, dataModel, user);
        return this.queryBuilder.sqlBuilder(queryData, queryData.filters);
    }


    // Define la estructura de las tablas
    private async setTable(tableName: string, tags: any): Promise<any> {


        return new Promise(async (resolve, reject) => {
            try {
                //this.client = createConnection(this.config);
                const getColumns = [];
                const newTable = {
                    table_name: tableName,
                    display_name: {
                        "default": this.normalizeName(tableName),
                        "localized": []
                    },
                    description: {
                        "default": `${this.normalizeName(tableName)}`,
                        "localized": []
                    },
                    table_granted_roles: [],
                    table_type: [],
                    columns: tags,
                    relations: [],
                    visible: true
                };
                resolve(newTable);
            } catch (err) {
                reject(err);
            }
        });
    }

    // Anyade a las tablas las columnas (tags)
    private setColumns(c, tableCount?: number) {
        let column: any = {};
        column.column_name = c;
        column.display_name = { default: this.normalizeName(c), localized: [] };
        column.description = { default: this.normalizeName(c), localized: [] };

        const dbType = c.toLowerCase().includes('fecha') || c.toLowerCase().includes('time') ? 'date' : 'text';

        column.column_type = dbType;
        column.column_type === 'numeric'
            ? column.aggregation_type = AggregationTypes.getValues()
            : column.aggregation_type = [{ value: 'none', display_name: 'no' }];
        column.column_granted_roles = [];
        column.row_granted_roles = [];
        column.visible = true;
        column.tableCount = tableCount || 0;

        return column;
    }

    private normalizeName(name: string) {
        let out = name;;
        return out.toLowerCase()
            .split(' ')
            .map((s) => s.charAt(0).toUpperCase() + s.substring(1))
            .join(' ');
    }

    createTable(queryData: any, user: any): string {
        this.queryBuilder = new InfluxBuilderService(queryData, { ds: { model: { tables: [] } } }, user._id);
        return this.queryBuilder.createTable(queryData);
    }

    generateInserts(queryData: any, user: any): string {

        this.queryBuilder = new InfluxBuilderService(queryData, { ds: { model: { tables: [] } } }, user._id);
        return this.queryBuilder.generateInserts(queryData);
    }


}
