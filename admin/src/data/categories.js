// Comprehensive category structure for the e-commerce store
export const categoryStructure = {
  Men: {
    Shirts: {
      "Formal": ["Slim Fit", "Regular Fit"],
      "Casual": ["Checked", "Plain"],
      "Denim": ["Light Wash", "Dark Wash"]
    },
    "T-Shirts": {
      "Round neck": ["Basic", "Oversized"],
      "V neck": ["Slim fit", "Casual fit"],
      "Polo": ["Stripped", "Plain"],
      "Full sleeve": [],
      "Half sleeve": []
    },
    Pants: {
      "Jeans": ["Baggy", "Straight fit"],
      "Formal": [],
      "Jogger": []
    },
    Hoodie: {
      "General": []
    }
  },
  Women: {
    Kurtis: {
      "Anarkali": ["Floor length", "Short"],
      "High/low kurti": [],
      "Full sleeve": [],
      "Sleeveless": []
    },
    Dresses: {
      "Full sleeve": ["Formal", "Casual"],
      "Sleeveless": ["Party Wear", "Casual"],
      "Bodycon": ["Sleeveless", "Full Sleeve"]
    }
  },
  Kids: {
    Shirts: {
      "Formal": ["Slim Fit", "Regular Fit"],
      "Casual": ["Checked", "Plain"],
      "Printed": []
    },
    "T-Shirts": {
      "Round neck": [],
      "V neck": [],
      "Graphic tees": ["Cartoons"]
    },
    Pants: {
      "Jeans": [],
      "Shorts": []
    },
    Frocks: {
      "Party": [],
      "Full Sleeveless": [],
      "Sleeveless": ["Summer Wear", "Party Wear"]
    }
  }
};

// Helper functions for category management
export const getSubCategories = (category) => {
  return categoryStructure[category] ? Object.keys(categoryStructure[category]) : [];
};

export const getClothTypes = (category, subCategory) => {
  return categoryStructure[category] && categoryStructure[category][subCategory] 
    ? Object.keys(categoryStructure[category][subCategory]) 
    : [];
};

export const getStyles = (category, subCategory, clothType) => {
  return categoryStructure[category] && 
         categoryStructure[category][subCategory] && 
         categoryStructure[category][subCategory][clothType]
    ? categoryStructure[category][subCategory][clothType]
    : [];
};

// Get all categories
export const getAllCategories = () => {
  return Object.keys(categoryStructure);
};

// Get all subcategories for a specific category
export const getAllSubCategories = (category) => {
  if (!categoryStructure[category]) return [];
  return Object.keys(categoryStructure[category]);
};

// Get all cloth types for a specific category and subcategory
export const getAllClothTypes = (category, subCategory) => {
  if (!categoryStructure[category] || !categoryStructure[category][subCategory]) return [];
  return Object.keys(categoryStructure[category][subCategory]);
};

// Get all styles for a specific category, subcategory, and cloth type
export const getAllStyles = (category, subCategory, clothType) => {
  if (!categoryStructure[category] || 
      !categoryStructure[category][subCategory] || 
      !categoryStructure[category][subCategory][clothType]) return [];
  return categoryStructure[category][subCategory][clothType];
};