# User Interface Process Flow - 3D Configurator

## 1. Seat Configuration & Layout

- **3D Seat Template**: Automatically displays correct configuration (2, 3, 5, or 7 seats) based on vehicle model.
- **Dynamic Layout**: 2-seater vehicle does not load 5-seater template, etc.
- **Navigation**:
  - LH tabs (Brand, Model) collapse into hidden panel.
  - RH panel (Material/Designing) appears.
  - Default tab: **Material**.
- **Header**:
  - Displays Vehicle Make & Model (e.g., "Toyota Hilux 2015+").
  - Company Logo ("MySeat") in top corner.
- **Seat Selection**:
  - Tabs below model: **All Seats**, **Driver**, **Passenger**, **Rear**.
  - **Copy Action**: Individual seat editing must prompt a "Copy to all seats?" action.
- **Controls**: Full rotation and zoom control.
- **Pricing**: Shown in bottom right, updates after Material+Design selection and AI-Design Application.

## 2. Right Sidebar Tabs

### A. Material Tab

- **Purpose**: Select Design Templates.
- **Display**: Grid of designs grouped by collection (e.g., "Angel Wings", "Original Car-line").
- **Access Control**:
  - Some designs are **Locked** (Member Access Only).
  - Locked designs can be previewed but prevent "Save" or "Next" actions.

### B. Colour Swatch Tab (Close up)

- **Structure**:
  - **Left Icons**:
    - **Middle** (Main seating area)
    - **Side Part** (Bolsters)
    - **Thread Part** (Stitching)
    - **Individual Selection** (Locked icon - Members Only).
- **Behavior**:
  - Selecting **Middle** or **Side** -> Displays **Leather Color Palette**.
  - Selecting **Thread** -> Displays **Thread Spool Palette**.
  - **Real-time Updates**: 3D model reflects changes immediately.

### C. Customise Tab

- **Features**: AI Design generation (Implied/Placeholder).

## 3. Workflow Rules

- **Saving**: Once a design is saved, user is automatically directed to the next tab.
- **Member Access**: "Individual Patch Selection" allow selecting/recolouring individual sections (Members Only).
