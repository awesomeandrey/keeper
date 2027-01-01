import React, {useState} from "react";
import EditForm from "../../../commons/forms/EditForm";
import Icon from "@salesforce/design-system-react/module/components/icon";

import IpcRenderController from "../../../../controllers/IpcRenderController";
import FolderProxy from "../../../../modules/dao/proxies/folder/FolderProxy";

import {Label} from "../../../../modules/translation/LabelService";
import {Channels} from "../../../../constants";
import {error} from "../../../../modules/util/toastify";

const FolderSetColorForm = props => {
    const {user: userInfo, folder, onSetColor, onCancel} = props;

    const [loading, setLoading] = useState(false);
    const [inputFields] = useState(new FolderProxy(folder).castToChangeColorFields());

    const handleSave = fields => {
        setLoading(true);
        const updatedFolder = new FolderProxy(folder).readFields(fields).toRecord();
        IpcRenderController.performAction({channelName: Channels.SAVE_FOLDER, data: {userInfo, folder: updatedFolder}})
            .then(_ => onSetColor(_))
            .catch(errorText => error({title: Label.Form_Folder_EditError, message: errorText}))
            .then(() => setLoading(false));
    };

    return (
        <EditForm
            label={Label.Form_Folder_SetColor}
            icon={<Icon category="utility" name="color_swatch" size="small"/>}
            loading={loading}
            fields={inputFields}
            onSave={handleSave}
            onCancel={onCancel}
        />
    );
};

export default FolderSetColorForm;
