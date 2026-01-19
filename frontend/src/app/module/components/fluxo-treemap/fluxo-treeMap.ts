import { LinkedDashboardProps } from "../fluxo-panels/fluxo-blank-panel/link-dashboards/link-dashboard-props";

export class TreeMap {
  size : { x: number, y: number; };
  id : string;
  data : { labels: any[], values: any[]; };
  dataDescription : any;
  colors : Array<string>;
  linkedDashboard : LinkedDashboardProps;
}