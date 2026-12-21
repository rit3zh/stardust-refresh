import type { TIconName } from "@/components/ui/icon";

interface IMoonPhase {
  name: string;
  icon: TIconName;
}

interface IMoon extends IMoonPhase {
  lit: number;
}

interface ISkyTile {
  icon: TIconName;
  label: string;
  value: string;
  detail: string;
}

export { type IMoon, type IMoonPhase, type ISkyTile };
