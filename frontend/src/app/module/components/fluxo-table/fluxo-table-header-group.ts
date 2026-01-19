export class FluxoTableHeaderGroup {
    public colspan: number = 1;
    public rowspan: number = 1;
    public title: string = '';

    constructor(init?: Partial<FluxoTableHeaderGroup>) {
        if (init) {
            Object.assign(this, init);
        }
    }
}