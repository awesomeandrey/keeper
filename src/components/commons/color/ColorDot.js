import React from "react";

const ColorDot = props => {
    const {color} = props;

    if (!color) return null;

    return (
        <span
            className="slds-m-left--x-small"
            style={{
                display: "inline-block",
                width: "0.55rem",
                height: "0.55rem",
                borderRadius: "50%",
                backgroundColor: color,
                boxShadow: "inset 0 0 1px rgba(0, 0, 0, 0.4)",
                verticalAlign: "middle"
            }}
        />
    );
};

export default ColorDot;
