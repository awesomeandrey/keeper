import React, {useState} from "react";
import Icon from "@salesforce/design-system-react/module/components/icon";
import EditForm from "../../../commons/forms/EditForm";

import IpcRenderController from "../../../../controllers/IpcRenderController";
import CredentialProxy from "../../../../modules/dao/proxies/credential/CredentialProxy";

import {Channels} from "../../../../constants";
import {Label} from "../../../../modules/translation/LabelService";

const CredentialSetColorForm = props => {
    const {user: userInfo, credential, onSetColor, onCancel} = props;

    const [loading, setLoading] = useState(false);
    const [inputFields] = useState(new CredentialProxy(credential).castToChangeColorFields());

    const handleSave = fields => {
        setLoading(true);
        const credentialToUpdate = new CredentialProxy(credential).readFields(fields).toRecord();
        IpcRenderController.performAction({
            channelName: Channels.SAVE_CREDENTIAL,
            data: {userInfo, credential: credentialToUpdate}
        })
            .then(savedCredential => onSetColor(savedCredential))
            .then(() => setLoading(false));
    };

    return (
        <EditForm
            label={Label.Form_Credential_SetColor}
            loading={loading}
            icon={<Icon category="utility" name="color_swatch" size="small"/>}
            fields={inputFields}
            onSave={handleSave}
            onCancel={onCancel}
        />
    );
};

export default CredentialSetColorForm;
