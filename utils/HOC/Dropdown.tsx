import React, { useState } from 'react';
import DropDownPicker, { ItemType } from 'react-native-dropdown-picker';

interface DropDownProps {
  placeholder?: string;
  items: ItemType<string>[];
  value: string | null;
  onChange: (value: string | null) => void;
}

const DropDown: React.FC<DropDownProps> = ({
  placeholder = 'Select an option',
  items,
  value,
  onChange,
}) => {
  const [open, setOpen] = useState(false);
  const [dropdownItems, setDropdownItems] = useState(items);

  return (
    <DropDownPicker
      style={{ borderColor: '#ccc', borderRadius: 5 }}
      placeholder={placeholder}
      placeholderStyle={{
        color: '#777',
        fontSize: 14,
      }}
      open={open}
      value={value}
      items={dropdownItems}
      setOpen={setOpen}
      setValue={callback => {
        const newValue = callback(value);
        onChange(newValue);
      }}
      setItems={setDropdownItems}
    />
  );
};

export default DropDown;
