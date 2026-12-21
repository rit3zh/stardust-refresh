import type { TextStyle } from "react-native";
import { PALETTE } from "./palette.const";

const TYPOGRAPHY_DETAIL: TextStyle = {
  color: PALETTE.secondary,
  fontSize: 13,
  lineHeight: 18,
};
const TYPOGRAPHY_HEADLINE: TextStyle = {
  color: PALETTE.text,
  fontSize: 17,
  lineHeight: 21,
  fontWeight: "600",
};
const TYPOGRAPHY_LABEL: TextStyle = {
  color: PALETTE.text,
  fontSize: 13,
  lineHeight: 18,
  fontWeight: "600",
};

const TYPOGRAPHY_SECTION: TextStyle = {
  color: PALETTE.text,
  fontSize: 20,
  lineHeight: 25,
  fontWeight: "700",
};

export {
  TYPOGRAPHY_DETAIL,
  TYPOGRAPHY_HEADLINE,
  TYPOGRAPHY_LABEL,
  TYPOGRAPHY_SECTION,
};
