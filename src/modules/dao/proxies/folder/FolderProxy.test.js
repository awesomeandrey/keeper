import FolderProxy from "./FolderProxy";
import FolderFieldNames from "./folder-field-names";

const SAMPLE_FOLDER = {
    [FolderFieldNames.ID]: "super-unique-record-id-123",
    [FolderFieldNames.NAME]: "keeper-folder"
};

describe("'FolderProxy'", () => {
    test("Default field sets", () => {
        const parser = new FolderProxy(SAMPLE_FOLDER);
        expect(parser.fieldsForView).toBeInstanceOf(Array);
        expect(parser.fieldsForView.length).toBeTruthy();
        expect(parser.fieldsForEdit).toBeInstanceOf(Array);
        expect(parser.fieldsForEdit.length).toBeTruthy();
        expect(parser.fieldsForCreate).toBeInstanceOf(Array);
        expect(parser.fieldsForCreate.length).toBeTruthy();
    });
    test("'color' field is read/write but excluded from standard field sets", () => {
        const folderWithoutColor = new FolderProxy(SAMPLE_FOLDER);
        expect(folderWithoutColor.color).toBeUndefined();
        expect(folderWithoutColor.fieldsForView.some(_ => _.name === FolderFieldNames.COLOR)).toBeFalsy();
        expect(folderWithoutColor.fieldsForCreate.some(_ => _.name === FolderFieldNames.COLOR)).toBeFalsy();
        expect(folderWithoutColor.fieldsForEdit.some(_ => _.name === FolderFieldNames.COLOR)).toBeFalsy();

        const folderWithColor = new FolderProxy({...SAMPLE_FOLDER, [FolderFieldNames.COLOR]: "#c23934"});
        expect(folderWithColor.color).toBe("#c23934");
    });
    test("castToChangeColorFields()", () => {
        const folderProxy = new FolderProxy(SAMPLE_FOLDER);
        const colorFields = folderProxy.castToChangeColorFields();
        expect(colorFields.length).toBe(1);
        expect(colorFields[0].name).toBe(FolderFieldNames.COLOR);
    });
});