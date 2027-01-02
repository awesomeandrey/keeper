import React, {useState} from "react";
import ColorSwatchPicker from "../../../../color/ColorSwatchPicker";

const ColorInputField = props => {
    const {fieldDef = {}, onChange} = props, {value = ""} = fieldDef;

    const [inputValue, setInputValue] = useState(value);

    const handleSelect = hex => {
        setInputValue(hex);
        if (typeof onChange === "function") {
            onChange({...fieldDef, value: hex});
        }
    };

    return <ColorSwatchPicker value={inputValue} onSelect={handleSelect}/>;
};

export default ColorInputField;
