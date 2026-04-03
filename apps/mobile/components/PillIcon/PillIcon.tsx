import { View } from 'react-native';
import type { IconSpec } from '@primecarehuib/shared';
import { RoundPill } from './shapes/RoundPill';
import { OvalPill } from './shapes/OvalPill';
import { TabletPill } from './shapes/TabletPill';
import { Syringe } from './shapes/Syringe';

const SIZE_MAP = { sm: 24, md: 40, lg: 64 } as const;
type SizeKey = keyof typeof SIZE_MAP;

interface Props {
  spec: IconSpec;
  size?: SizeKey | number;
}

function SinglePill({ spec, px }: { spec: IconSpec; px: number }) {
  if (spec.isInjection) return <Syringe color={spec.color} size={px} />;
  switch (spec.shape) {
    case 'oval':     return <OvalPill color={spec.color} size={px} shape="oval" />;
    case 'capsule':  return <OvalPill color={spec.color} size={px} shape="capsule" />;
    case 'tablet':   return <TabletPill color={spec.color} size={px} />;
    default:         return <RoundPill color={spec.color} size={px} />;
  }
}

export function PillIcon({ spec, size = 'md' }: Props) {
  const px = typeof size === 'number' ? size : SIZE_MAP[size];
  const units = Math.min(spec.units ?? 1, 6); // cap display at 6

  if (units <= 1) return <SinglePill spec={spec} px={px} />;

  return (
    <View style={{ flexDirection: 'row', gap: 4, alignItems: 'center' }}>
      {Array.from({ length: units }).map((_, i) => (
        <SinglePill key={i} spec={spec} px={px} />
      ))}
    </View>
  );
}
