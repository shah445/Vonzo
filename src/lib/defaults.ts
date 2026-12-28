import type {
  CategoryInput,
  OptionGroupInput,
  TurnaroundInput,
} from "./validation";

// Blank records for the "new …" forms. Kept outside the form components so
// both the server pages and the browser code can import them.

export const EMPTY_CATEGORY: CategoryInput = {
  id: null,
  name: "",
  slug: "",
  description: "",
  imageUrl: null,
  isActive: true,
};

export const EMPTY_TURNAROUND: TurnaroundInput = {
  id: null,
  name: "",
  description: "",
  minDays: 1,
  maxDays: 1,
  surchargeBp: 0,
  isActive: true,
};

export const EMPTY_OPTION_GROUP: OptionGroupInput = {
  id: null,
  name: "",
  helpText: "",
  values: [],
};
