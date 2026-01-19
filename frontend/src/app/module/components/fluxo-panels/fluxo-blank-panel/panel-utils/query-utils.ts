import { MAX_TABLE_ROWS_FOR_ALERT } from '@fluxo/configs/config';
import { Query } from '@fluxo/models/model.index';
import { FluxoDialogController } from '@fluxo/shared/components/shared-components.index';
import { FluxoBlankPanelComponent } from '../fluxo-blank-panel.component';

import { ChartsConfigUtils } from './charts-config-utils';
import { PanelInteractionUtils } from './panel-interaction-utils';

export const QueryUtils = {

  /**
   * Creates fake columns for SQL Queries
   * @return builded column
   */

  createColumn: (columnName: string, columnType: string, sqlOriginTable: any): any => {
    const column = {

      table_id: sqlOriginTable?.value, // Si es no relacional no tiene table_id
      column_name: columnName,
      column_type: columnType,
      description: { default: columnName, locaized: [] },
      display_name: { default: columnName, localized: [] },
      format: null,
      aggregation_type: [{ display_name: "no", value: "none", selected: true }],
      column_granted_roles: [],
      row_granted_roles: [],
      ordenation_type: 'No',
      tableCount: 0,
      visible: true

    }

    return column;

  },


  /**
   * Switch sql mode or eda mode and run query
   * @param ebp FluxoBlankPanelComponent
   * @param query query to run
   * 
   */
  switchAndRun: async (ebp: FluxoBlankPanelComponent, query: Query) => {
    if (!ebp.modeSQL) {

      const response = await ebp.dashboardService.executeQuery(query).toPromise();
      return response;

    } else {

      const response = await ebp.dashboardService.executeSqlQuery(query).toPromise();
      const numFields = response[0].length;
      const types = new Array(numFields);
      types.fill(null);

      for (let row = 0; row < response[1].length; row++) {
        response[1][row].forEach((field, i) => {
          if (types[i] === null) {
            if (typeof field === 'number') {
              types[i] = 'numeric';
            } else if (typeof field === 'string') {
              types[i] = 'text';
            }
          }
        });
        if (!types.includes(null)) {
          break;
        }
      }

      ebp.currentQuery = [];
      types.forEach((type, i) => {
        ebp.currentQuery.push(QueryUtils.createColumn(response[0][i], type, ebp.sqlOriginTable));
      });

      return response;
    }
  },


  getQueryFromServer: async (ebp: FluxoBlankPanelComponent, query: Query): Promise<string> => {

    const serverquery = await ebp.dashboardService.getBuildedQuery(query).toPromise();
    return serverquery;

  },

  /**
 * Runs a query and sets panel chart
 * @param globalFilters flag to apply when runQuery() is called from dashboard component.
 */

  runQuery: async (ebp: FluxoBlankPanelComponent, globalFilters: boolean) => {
    ebp.display_v.disablePreview = false;

    if (!globalFilters) {

      ebp.spinnerService.on();

    } else {
      ebp.panelChart.NO_DATA = false;
      ebp.display_v.minispinner = true;
    }

    try {
      let query;
      if (ebp.panelChart) ebp.panelChart.destroyComponent();
      query = ebp.switchAndBuildQuery();
      /**Add fake column if SQL mode and there isn't fields yet */
      if (query.query.modeSQL && query.query.fields.length === 0 && !ebp.noSql) {
        query.query.fields.push(QueryUtils.createColumn('custom', null, ebp.sqlOriginTable));
      }

      // FER Influx. Si es no sql, coger lo que se escribe en el recuadro de texto de consulta
      if (ebp.noSql) {
        query.SQLexpression = ebp.currentSQLQuery;
      }

      // Execute query
      const response = await QueryUtils.switchAndRun(ebp, query);
      ebp.chartLabels = ebp.chartUtils.uniqueLabels(response[0]);   // Chart labels
      ebp.chartData = response[1];       // Chart data
      sessionStorage.setItem(ebp.panel.id, response[1][response[1].length - 1]); // Fer: Guardamos el ultimo resultado en resultado en memoria para calcular el indicador global
      ebp.ableBtnSave();                 // Button save

      /* Labels i Data - Arrays */
      if (!globalFilters) {

        PanelInteractionUtils.verifyData(ebp);
        ebp.changeChartType('table', 'table', null);
        ebp.chartForm.patchValue({
          chart: ebp.chartUtils.chartTypes.find(o => o.value === 'table')
        });
        ebp.spinnerService.off();

      } else {

        ebp.reloadContent();
        ebp.display_v.minispinner = false;

      }

      ebp.index = 1;
      ebp.display_v.saved_panel = true;

    } catch (err) {

      ebp.alertService.addError(err);
      ebp.spinnerService.off();
    }

  },

  /**
  * Runs actual query when execute button is pressed to check for heavy queries
  */
  runManualQuery: (ebp: FluxoBlankPanelComponent) => {
    /**No check in sql mode */
    if (ebp.modeSQL) {
      QueryUtils.runQuery(ebp, false);
      return;
    }


    /**
    * Cumulative sum check 
    */
    const dataDescription = ebp.chartUtils.describeData(ebp.currentQuery, ebp.chartLabels);
    const cumulativeSum = ebp.currentQuery.filter(field => field.column_type === 'date' && field.cumulativeSum === true).length > 0;

    if (dataDescription.otherColumns.length > 1 && cumulativeSum) {
      ebp.cumsumAlertController = new FluxoDialogController({
        params: null,
        close: (event) => {
          ebp.cumsumAlertController = null;
        }
      })
    } else {

      /**
          * Too much rows check
          */
      const totalTableCount = ebp.currentQuery.reduce((a, b) => {
        return a + parseInt(b.tableCount);
      }, 0);
      const aggregations = ebp.currentQuery.filter(col => col.aggregation_type.filter(agg => (agg.value !== 'none' && agg.selected === true)).length > 0).length;
      /**
       * If the table row count is greather than the MAX_TABLE_ROWS_FOR_ALERT
       * And there is no aggretation
       * And there is no limit OR the limit is over the MAX_TABLE_ROWS_FOR_ALERT 
       */
      if ((totalTableCount > MAX_TABLE_ROWS_FOR_ALERT) && (ebp.selectedFilters.length + aggregations <= 0)
        && ((ebp.queryLimit == undefined) || (ebp.queryLimit > MAX_TABLE_ROWS_FOR_ALERT))) {

        ebp.alertController = new FluxoDialogController({
          params: { totalTableCount: totalTableCount },
          close: (event, response) => {
            if (response) {
              QueryUtils.runQuery(ebp, false);
            }
            ebp.alertController = null;
          }
        });

      } else {
        QueryUtils.runQuery(ebp, false);
      }
    }
  },


  /**
   * Builds a query object
   */
  initFluxoQuery: (ebp: FluxoBlankPanelComponent): Query => {

    const config = ChartsConfigUtils.setConfig(ebp);

    const params = {
      table: '',
      dataSource: ebp.inject.dataSource._id,
      panel: ebp.panel.id,
      dashboard: ebp.inject.dashboard_id,
      filters: ebp.mergeFilters(ebp.selectedFilters, ebp.globalFilters),
      config: config.getConfig(),
      queryLimit: ebp.queryLimit
    };

    return ebp.queryBuilder.normalQuery(ebp.currentQuery, params);
  },


  /**
   * Builds a query object
   */
  initSqlQuery: (ebp: FluxoBlankPanelComponent): Query => {

    const config = ChartsConfigUtils.setConfig(ebp);
    const params = {
      table: '',
      dataSource: ebp.inject.dataSource._id,
      panel: ebp.panel.id,
      dashboard: ebp.inject.dashboard_id,
      filters: ebp.mergeFilters(ebp.selectedFilters, ebp.globalFilters),
      config: config.getConfig()
    };

    return ebp.queryBuilder.normalQuery(ebp.currentQuery, params, true, ebp.currentSQLQuery);

  }
}