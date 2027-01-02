import React from "react";
import SwatchPicker from "@salesforce/design-system-react/module/components/color-picker/private/swatch-picker";

import {COLOR_SWATCHES} from "./colors";

const ColorSwatchPicker = props => {
    const {value = "", onSelect} = props;

    const handleSelect = (event, {hex}) => {
        if (typeof onSelect === "function") {
            onSelect(hex === value ? "" : hex);
        }
    };

    return (
        <div style={{textAlign: "center"}}>
            <SwatchPicker
                color={{hex: value}}
                labels={{}}
                swatchColors={COLOR_SWATCHES}
                onSelect={handleSelect}
            />
        </div>
    );
};

export default ColorSwatchPicker;
