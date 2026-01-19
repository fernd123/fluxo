export class FluxoTableColGroup {
    public id: string;
    public title: string;
    public visible: boolean = true;
    
    constructor(init: Partial<FluxoTableColGroup>) {
        Object.assign(this, init);
    }
}