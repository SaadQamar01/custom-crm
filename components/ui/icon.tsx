import React from 'react';
import { type StyleProp, type TextStyle } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

// Icon name mapping from SF Symbols to Material/Ionicons
type IconName =
  | 'phone.fill'
  | 'phone'
  | 'clock.fill'
  | 'person.fill'
  | 'checkmark.circle.fill'
  | 'chevron.down'
  | 'phone.down.fill'
  | 'magnifyingglass'
  | 'xmark.circle.fill'
  | 'envelope'
  | 'clock'
  | 'message.fill'
  | 'person.slash'
  | 'arrow.up.right'
  | 'arrow.down.left'
  | 'phone.down'
  | 'trash';

interface IconProps {
  name: IconName;
  size?: number;
  color: string;
  style?: StyleProp<TextStyle>;
}

export function IconSymbol({ name, size = 24, color, style }: IconProps) {
  const iconMap: Record<IconName, { library: 'material' | 'ionicons'; iconName: string }> = {
    'phone.fill': { library: 'ionicons', iconName: 'call' },
    phone: { library: 'ionicons', iconName: 'call-outline' },
    'clock.fill': { library: 'ionicons', iconName: 'time' },
    'person.fill': { library: 'ionicons', iconName: 'person' },
    'checkmark.circle.fill': { library: 'ionicons', iconName: 'checkmark-circle' },
    'chevron.down': { library: 'ionicons', iconName: 'chevron-down' },
    'phone.down.fill': { library: 'ionicons', iconName: 'call' },
    magnifyingglass: { library: 'ionicons', iconName: 'search' },
    'xmark.circle.fill': { library: 'ionicons', iconName: 'close-circle' },
    envelope: { library: 'ionicons', iconName: 'mail-outline' },
    clock: { library: 'ionicons', iconName: 'time-outline' },
    'message.fill': { library: 'ionicons', iconName: 'chatbubble' },
    'person.slash': { library: 'ionicons', iconName: 'person-remove' },
    'arrow.up.right': { library: 'ionicons', iconName: 'arrow-up-outline' },
    'arrow.down.left': { library: 'ionicons', iconName: 'arrow-down-outline' },
    'phone.down': { library: 'ionicons', iconName: 'call-outline' },
    trash: { library: 'ionicons', iconName: 'trash-outline' },
  };

  const icon = iconMap[name] || { library: 'ionicons', iconName: 'help-outline' };

  if (icon.library === 'ionicons') {
    return <Ionicons name={icon.iconName} size={size} color={color} style={style} />;
  }

  return <MaterialIcons name={icon.iconName} size={size} color={color} style={style} />;
}

