import { LinkedDashboardProps } from '@fluxo/components/fluxo-panels/fluxo-blank-panel/link-dashboards/link-dashboard-props';
export class FluxoFunnel {
  size : { x: number, y: number; };
  id : string;
  data : { labels: any[], values: any[]; };
  dataDescription : any;
  colors : Array<string>;
  linkedDashboard : LinkedDashboardProps;
}