import type { SymbolViewProps } from 'expo-symbols';

type TIconName = SymbolViewProps['name'];

interface IIcon {
  name: TIconName;
  size?: number;
  color?: string;
}

export { type IIcon, type TIconName };
