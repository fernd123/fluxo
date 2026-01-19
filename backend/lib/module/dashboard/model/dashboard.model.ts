import * as mongoose from 'mongoose';
import { IGroup } from '../../admin/groups/model/group.model';
import { IUser } from '../../admin/users/model/user.model';

export interface IDashboard extends mongoose.Document {
    config: IDashboardConfig;
    user: IUser;
    group: IGroup[];
}

interface IDashboardConfig {
    sendViaMailConfig: any;
    title: string;
    visible: string;
    favorite: boolean;
    ds: any;
    panel: any[];
    onlyIcanEdit: boolean;
    styles:any;
    img: String;
}

const DashboardSchema = new mongoose.Schema({
    config: { type: Object },
    img: { type: String, required: false },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    group: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Group', required: false }]
}, { collection: 'dashboard', strict: false });

export default mongoose.model<IDashboard>('Dashboard', DashboardSchema);
