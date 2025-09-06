# Resize It - Context Document

## Overview
This application allows users to select multiple images, compress them to reduce file size, and save them to a designated folder. Users can then view, manage, and share these compressed images through a simple interface.

## User Flow
1. User opens the application
2. User navigates to the Home Screen
3. User selects multiple images for compression
4. User initiates compression process
5. App compresses images and saves them to default folder
6. User can view compressed images in a gallery view
7. User can interact with saved images (view, share, delete)

## Screens

### Home Screen
- **Purpose**: Entry point for the application
- **Components**:
  - App title/header "Resize It"
  - Brief description of app functionality
  - "Upload Images" button (primary action)
  - Navigation to Compressed Images Screen
  - Settings button (optional)
- **Actions**:
  - Clicking "Upload Images" opens device file picker
  - User can select multiple images
  - After selection, "Compress & Save" button appears

### Compression Process
- **Purpose**: Process selected images and save results
- **Components**:
  - Progress indicator
  - Cancel button
  - Summary of compression (number of images, original size, compressed size)
- **Actions**:
  - App compresses each image sequentially
  - Shows progress during compression
  - Notifies user upon completion
  - Automatically navigates to Compressed Images Screen

### Compressed Images Screen
- **Purpose**: Display and manage saved compressed images
- **Components**:
  - Grid view of compressed images
  - Sort/filter options (by date, size, etc.)
  - Empty state when no images are present
  - Navigation back to Home Screen
- **Actions**:
  - Clicking an image opens detailed view
  - Long-press or selection mode for multiple images
  - Options to share or delete selected images

### Image Detail Screen
- **Purpose**: View single image with options
- **Components**:
  - Full-screen image view
  - Image details (original size, compressed size, date)
  - Action buttons (share, delete, etc.)
  - Back button
- **Actions**:
  - Pinch to zoom image
  - Share image to other apps
  - Delete image with confirmation
  - Return to grid view

## Technical Considerations

### Image Compression
- Support for common image formats (JPEG, PNG, etc.)
- Configurable compression quality (slider or presets)
- Maintain aspect ratio during compression
- Option to resize dimensions as part of compression

### Storage
- Default save location: dedicated "ResizeIt" folder
- Optional: allow user to select custom save location
- Metadata storage for original vs. compressed size comparison

### Performance
- Background processing for large batches
- Memory management for large images
- Caching of thumbnails for grid view

## Dependencies
- Expo Router
- TypeScript
- Expo Image Picker
- Expo Image Manipulator
- Expo Permissions API

## Future Enhancements
- Batch renaming of compressed files
- Cloud backup integration
- Advanced compression algorithms
- Image editing features before compression
- Scheduled compression tasks
- Compression profiles for different use cases

## User Settings
- Default compression quality
- Default save location
- Theme preferences (light/dark)
- Grid view density
- Auto-delete original after successful compression option

## Error Handling
- Insufficient storage space
- Unsupported file formats
- Compression failures
- Permission issues

## Developer Information
- Developed by Jeremy Jay
- Version 1.0.0
- Built with React Native and Expo

## Tech Stack
- React Native with TypeScript, Expo, Expo router, Expo image picker, Expo image manipulator, Expo permissions API
- React Native Paper
- React Native Reanimated
- React Native Gesture Handler

## Folder Structure

resize-it/
├── app/                      # Expo Router app directory
│   ├── (tabs)/               # Tab-based navigation
│   │   ├── index.tsx         # Home screen
│   │   ├── gallery.tsx       # Compressed images gallery
│   │   └── _layout.tsx       # Tab layout configuration
│   ├── image/                # Image-related screens
│   │   ├── [id].tsx          # Image detail screen
│   │   └── compress.tsx      # Compression process screen
│   ├── settings.tsx          # Settings screen
│   └── _layout.tsx           # Root layout configuration
├── assets/                   # Static assets
│   ├── fonts/                # Custom fonts
│   ├── images/               # App images and icons
│   └── animations/           # Lottie animations
├── components/               # Reusable components
│   ├── ui/                   # UI components
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── ProgressBar.tsx
│   │   └── ...
│   ├── layout/               # Layout components
│   │   ├── Container.tsx
│   │   ├── Header.tsx
│   │   └── ...
│   ├── gallery/              # Gallery-specific components
│   │   ├── ImageGrid.tsx
│   │   ├── ImageTile.tsx
│   │   └── ...
│   └── compression/          # Compression-specific components
│       ├── CompressionForm.tsx
│       ├── ProgressIndicator.tsx
│       └── ...
├── constants/                # App constants
│   ├── colors.ts             # Color definitions
│   ├── theme.ts              # Theme configuration
│   └── config.ts             # App configuration
├── hooks/                    # Custom React hooks
│   ├── useImagePicker.ts
│   ├── useCompression.ts
│   ├── useStorage.ts
│   └── ...
├── services/                 # Service modules
│   ├── compression.ts        # Image compression logic
│   ├── storage.ts            # File storage operations
│   ├── permissions.ts        # Permission handling
│   └── analytics.ts          # Analytics tracking
├── utils/                    # Utility functions
│   ├── fileSystem.ts         # File system helpers
│   ├── imageUtils.ts         # Image processing utilities
│   ├── formatters.ts         # Data formatting helpers
│   └── ...
├── context/                  # React Context providers
│   ├── AppContext.tsx        # Global app state
│   ├── ThemeContext.tsx      # Theme provider
│   └── ...
├── types/                    # TypeScript type definitions
│   ├── image.ts              # Image-related types
│   ├── navigation.ts         # Navigation types
│   └── ...
├── .gitignore                # Git ignore file
├── app.json                  # Expo configuration
├── babel.config.js           # Babel configuration
├── package.json              # NPM package configuration
├── tsconfig.json             # TypeScript configuration
└── README.md                 # Project documentation

## Development Roadmap

### Phase 1: Project Setup and Basic Structure
1. **Initialize Expo project with TypeScript**
   - Create new Expo project with TypeScript template
   - Configure Expo Router
   - Set up folder structure

2. **Configure theme and styling**
   - Set up React Native Paper
   - Define color palette and theme constants
   - Create basic UI components (Button, Card, etc.)

3. **Set up navigation structure**
   - Implement tab navigation
   - Create placeholder screens
   - Set up navigation between screens

### Phase 2: Core Functionality - Image Selection and Compression
4. **Implement image selection**
   - Set up Expo Image Picker
   - Create image selection UI on Home Screen
   - Handle multiple image selection

5. **Build compression service**
   - Implement image compression using Expo Image Manipulator
   - Create compression options UI (quality slider, resize options)
   - Build progress tracking mechanism

6. **Develop storage service**
   - Set up file system operations
   - Create dedicated folder for compressed images
   - Implement metadata storage for images

### Phase 3: Gallery and Image Management
7. **Build gallery screen**
   - Create image grid component
   - Implement thumbnail loading and caching
   - Add empty state for when no images exist

8. **Implement image detail screen**
   - Create image viewer with zoom capability
   - Display image metadata (original vs. compressed size)
   - Add share and delete functionality

9. **Add multi-select functionality**
   - Implement long-press for selection mode
   - Create batch operations (delete multiple, share multiple)
   - Add selection indicators and count

### Phase 4: User Experience and Polish
10. **Implement settings screen**
    - Create default compression quality setting
    - Add theme toggle (light/dark)
    - Implement save location preference

11. **Add animations and transitions**
    - Implement smooth transitions between screens
    - Add loading animations
    - Create micro-interactions for better feedback

12. **Implement error handling**
    - Add error boundaries
    - Create user-friendly error messages
    - Implement retry mechanisms

### Phase 5: Testing and Deployment
13. **Perform testing**
    - Test on multiple devices
    - Check performance with large batches of images
    - Verify all user flows

14. **Optimize performance**
    - Implement lazy loading for gallery
    - Optimize memory usage during compression
    - Add background processing for large batches

15. **Prepare for deployment**
    - Configure app.json for stores
    - Create app icons and splash screen
    - Write store descriptions and screenshots

### Phase 6: Future Enhancements
16. **Implement advanced features**
    - Add batch renaming capability
    - Create compression profiles
    - Implement cloud backup integration

17. **Add analytics and monitoring**
    - Set up usage tracking
    - Implement crash reporting
    - Create performance monitoring

18. **Continuous improvement**
    - Gather user feedback
    - Prioritize feature requests
    - Plan for regular updates
