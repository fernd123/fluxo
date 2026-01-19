import { LinkedDashboardProps } from '../fluxo-panels/fluxo-blank-panel/link-dashboards/link-dashboard-props';

export class FluxoMap{

  div_name : string ;
  coordinates : Array<Array<number>>;
  zoom : number;
  data : any;
  color:string;
  legendPosition:string;
  logarithmicScale : boolean;
  labels : Array<string>;
  maps : Array<Object>;
  query: Array<any>;
  linkedDashboard : LinkedDashboardProps;

}