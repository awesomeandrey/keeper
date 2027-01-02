import fs from "fs";
import CredentialsDAO from "../dao/CredentialsDAO";
import DataSnapshotService from "./DataSnapshotService";
import FolderFieldNames from "../dao/proxies/folder/folder-field-names";
import CredentialFieldNames from "../dao/proxies/credential/credential-field-names";

const SOURCE_FILE_PATH = "jest-snapshot-source.json";
const EXPORT_FILE_PATH = "jest-snapshot-export.json";
const TARGET_FILE_PATH = "jest-snapshot-target.json";
const ENCRYPTION_KEY = "secret-key-123";

const FOLDER_COLOR = "#c23934";
const CREDENTIAL_COLOR = "#1b96ff";

const TEST_FILES = [SOURCE_FILE_PATH, EXPORT_FILE_PATH, TARGET_FILE_PATH];

describe("'DataSnapshotService'", () => {
    beforeEach(() => {
        TEST_FILES.forEach(_ => fs.writeFileSync(_, ""));
    });
    afterEach(() => {
        TEST_FILES.forEach(_ => fs.existsSync(_) && fs.unlinkSync(_));
    });

    test("exportSnapshot() preserves the 'color' field on folders and credentials", () => {
        const sourceFileData = {sourceFilePath: SOURCE_FILE_PATH, encryptionKey: ENCRYPTION_KEY};
        const dao = CredentialsDAO.getInstance(sourceFileData);
        const savedFolder = dao.saveFolder({
            [FolderFieldNames.NAME]: "Banking",
            [FolderFieldNames.COLOR]: FOLDER_COLOR
        });
        const savedCredential = dao.saveCredential({
            [CredentialFieldNames.NAME]: "Router",
            [CredentialFieldNames.COLOR]: CREDENTIAL_COLOR
        });

        DataSnapshotService.exportSnapshot({fileData: sourceFileData, targetFilePath: EXPORT_FILE_PATH});

        const exportedSnapshot = JSON.parse(fs.readFileSync(EXPORT_FILE_PATH, "utf8"));
        const exportedFolder = exportedSnapshot[dao.tables.FOLDERS]
            .find(_ => _[FolderFieldNames.ID] === savedFolder[FolderFieldNames.ID]);
        const exportedCredential = exportedSnapshot[dao.tables.CREDENTIALS]
            .find(_ => _[CredentialFieldNames.ID] === savedCredential[CredentialFieldNames.ID]);

        expect(exportedFolder[FolderFieldNames.COLOR]).toBe(FOLDER_COLOR);
        expect(exportedCredential[CredentialFieldNames.COLOR]).toBe(CREDENTIAL_COLOR);
    });

    test("importSnapshot() carries the 'color' field into a different data file", () => {
        const sourceFileData = {sourceFilePath: SOURCE_FILE_PATH, encryptionKey: ENCRYPTION_KEY};
        const sourceDao = CredentialsDAO.getInstance(sourceFileData);
        sourceDao.saveFolder({[FolderFieldNames.NAME]: "Crypto", [FolderFieldNames.COLOR]: FOLDER_COLOR});
        sourceDao.saveCredential({[CredentialFieldNames.NAME]: "Wallet", [CredentialFieldNames.COLOR]: CREDENTIAL_COLOR});
        const snapshot = DataSnapshotService.buildSnapshot({fileData: sourceFileData});

        const targetFileData = {sourceFilePath: TARGET_FILE_PATH, encryptionKey: ENCRYPTION_KEY};
        DataSnapshotService.importSnapshot({fileData: targetFileData, snapshot});

        const targetDao = CredentialsDAO.getInstance(targetFileData);
        const importedFolder = targetDao.selectFoldersAll().find(_ => _[FolderFieldNames.NAME] === "Crypto");
        const importedCredential = targetDao.selectCredentialsAll().find(_ => _[CredentialFieldNames.NAME] === "Wallet");

        expect(importedFolder[FolderFieldNames.COLOR]).toBe(FOLDER_COLOR);
        expect(importedCredential[CredentialFieldNames.COLOR]).toBe(CREDENTIAL_COLOR);
    });
});
