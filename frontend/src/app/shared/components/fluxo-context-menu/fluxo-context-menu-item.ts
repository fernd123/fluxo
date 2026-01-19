export class FluxoContextMenuItem {
    public label: string;
    public icon: string;
    public items: FluxoContextMenuItem[];
    public command: () => void = () => {};

    constructor(init: Partial<FluxoContextMenuItem>) {
        Object.assign(this, init);
    }

}
