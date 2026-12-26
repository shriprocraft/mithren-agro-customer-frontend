// PLACEHOLDER DATA: the "Completed projects" on the About page.
//
// The first 12 are the project types Mithren Agro already presents in the Investor Portal; the other 6 are
// supporting works chosen to go with them. The names, descriptions and pictures are placeholders: no location,
// date, size, partner, cost or return is stated, because none has been provided. For each project the owner
// confirms, replace the text (and add a location or year if wanted) and set `placeholder: false`. While any
// entry is still a placeholder, the page says that project details are being confirmed.

export type ProjectField = "Crop production" | "Dairy" | "Fish farming" | "Poultry" | "Biogas & composting" | "Agri & forestry" | "Farm support";

export interface CompletedProject {
  name: string;
  field: ProjectField;
  text: string;
  image: string;
  placeholder: boolean;
}

const image = (name: string) => `/images/investors/${name}.jpg`;
const placeholder = true;

export const completedProjects: CompletedProject[] = [
  // Core project types (Investor Portal).
  { name: "Organic Vegetable Cultivation", field: "Crop production", text: "Seasonal vegetables grown with natural inputs and careful soil management.", image: image("crop-production"), placeholder },
  { name: "Organic Fruit Cultivation", field: "Crop production", text: "Fruit orchards raised with organic manure and mulching.", image: image("crop-production"), placeholder },
  { name: "Sustainable Dairy Farm", field: "Dairy", text: "Clean housing, green fodder and daily care for milch animals.", image: image("dairy-farming"), placeholder },
  { name: "Integrated Dairy Development", field: "Dairy", text: "Fodder, milking and collection brought together on one site.", image: image("dairy-farming"), placeholder },
  { name: "Freshwater Fish Farming", field: "Fish farming", text: "Pond preparation, stocking and water care for freshwater fish.", image: image("fish-farming"), placeholder },
  { name: "Intensive Aquaculture Development", field: "Fish farming", text: "Aerated tanks that raise fish in less space and water.", image: image("fish-farming"), placeholder },
  { name: "Broiler Poultry Farming", field: "Poultry", text: "Ventilated sheds with managed feed, water and hygiene.", image: image("poultry-farming"), placeholder },
  { name: "Layer Poultry Farming", field: "Poultry", text: "Housing, feeding and collection set up for egg production.", image: image("poultry-farming"), placeholder },
  { name: "Agricultural Waste-to-Biogas", field: "Biogas & composting", text: "Farm waste turned into cooking gas and slurry for the fields.", image: image("biogas-composting"), placeholder },
  { name: "Organic Compost Production", field: "Biogas & composting", text: "Crop residue and manure composted for use on farms.", image: image("biogas-composting"), placeholder },
  { name: "Sustainable Timber Plantation", field: "Agri & forestry", text: "Timber trees planted and maintained on suitable land.", image: image("agri-forestry"), placeholder },
  { name: "Integrated Agroforestry", field: "Agri & forestry", text: "Trees and crops grown side by side on the same land.", image: image("agri-forestry"), placeholder },
  // Supporting works.
  { name: "Drip Irrigation Setup", field: "Farm support", text: "Drip lines that bring water straight to the roots.", image: image("crop-production"), placeholder },
  { name: "Rainwater Harvesting Ponds", field: "Farm support", text: "Farm ponds that store rain for the dry months.", image: image("fish-farming"), placeholder },
  { name: "Seedling Nursery", field: "Farm support", text: "Healthy vegetable and tree seedlings raised for planting.", image: image("agri-forestry"), placeholder },
  { name: "Vermicompost Unit", field: "Farm support", text: "Earthworm beds that turn farm waste into rich compost.", image: image("biogas-composting"), placeholder },
  { name: "Green Fodder Plot", field: "Farm support", text: "Fodder grown close to the herd, through the year.", image: image("dairy-farming"), placeholder },
  { name: "Grain Cleaning and Packing Unit", field: "Farm support", text: "Rice, millets and pulses cleaned, graded and packed.", image: image("crop-production"), placeholder },
];
