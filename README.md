# Dynamic Programming Visualizer

An interactive web-based visualization tool for learning and understanding Dynamic Programming algorithms. This tool helps students and developers visualize how DP algorithms work through step-by-step animations.

## Features

- **Multiple Algorithms**: Visualize popular DP algorithms including:
  - Longest Common Subsequence (LCS)
  - Matrix Chain Multiplication (MCM)

- **Three Execution Modes**:
  - **Recursion**: See the naive recursive approach with exponential time complexity
  - **Memoization (Top-Down)**: Understand how caching optimizes recursive solutions
  - **Tabulation (Bottom-Up)**: Learn the iterative DP approach with optimal time complexity

- **Interactive Controls**:
  - Play/Pause animation
  - Step forward/backward through execution
  - Adjustable animation speed
  - Zoom in/out on recursion trees
  - Auto-fit tree to viewport

- **Visual Representations**:
  - Recursion tree visualization with node states
  - DP table/array visualization with cell highlighting
  - Real-time code execution highlighting
  - Detailed step-by-step explanations

## Getting Started

### Prerequisites

- Node.js (v12 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/anujmagar777/DP-visualizer.git
cd DP-visualizer
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
npm start
```

4. Open your browser and navigate to:
```
http://localhost:3000
```

## Usage

### Longest Common Subsequence (LCS)

1. Select "Longest Common Subsequence (LCS)" from the algorithm dropdown
2. Enter two strings separated by a comma (e.g., `ACT,RACE`)
3. Choose execution mode (Recursion, Memoization, or Tabulation)
4. Click "Visualize" to start the animation
5. Use playback controls to navigate through steps

**Example Inputs**:
- `ACT,RACE` - LCS is "AC" (length 2)
- `ABCBDAB,BDCABA` - LCS is "BCBA" (length 4)
- `AGGTAB,GXTXAYB` - LCS is "GTAB" (length 4)

### Matrix Chain Multiplication (MCM)

1. Select "Matrix Chain Multiplication" from the algorithm dropdown
2. Enter matrix dimensions separated by commas (e.g., `5,4,6,2,7`)
   - For n matrices, you need n+1 dimensions
   - Example: `5,4,6,2,7` represents matrices A1(5×4), A2(4×6), A3(6×2), A4(2×7)
3. Choose execution mode (Recursion or Tabulation)
4. Click "Visualize" to start the animation

**Example Inputs**:
- `5,4,6,2,7` - 4 matrices with dimensions 5×4, 4×6, 6×2, 2×7
- `10,20,30,40` - 3 matrices with dimensions 10×20, 20×30, 30×40

## Understanding the Visualization

### Color Coding

- **Unvisited (Gray)**: Nodes/cells not yet processed
- **Active (Yellow)**: Currently processing node/cell
- **Completed (Green)**: Finished processing with computed result
- **Highlighted (Orange)**: Currently highlighted cell in DP table

### Step Information

Each step displays:
- Current operation being performed
- Comparison details (for LCS)
- Cost calculations (for MCM)
- Code line being executed

### Tree View

- Shows the recursion tree structure
- Each node displays the function call and its result
- Zoom controls help navigate large trees
- Auto-fit option adjusts zoom to fit viewport

### Table View

- Displays the DP table/array
- Shows how values are computed bottom-up (tabulation) or cached (memoization)
- Highlights current cell being computed
- Shows row and column headers for context

## Algorithm Details

### Longest Common Subsequence

**Problem**: Find the longest subsequence present in both strings.

**Time Complexity**:
- Recursion: O(2^n) - exponential
- Memoization: O(m×n) - polynomial
- Tabulation: O(m×n) - polynomial

**Space Complexity**:
- Recursion: O(m+n) - stack space
- Memoization: O(m×n) - for memo table
- Tabulation: O(m×n) - for DP table

### Matrix Chain Multiplication

**Problem**: Find the most efficient way to multiply a chain of matrices.

**Time Complexity**:
- Recursion: O(2^n) - exponential
- Tabulation: O(n³) - polynomial

**Space Complexity**:
- Recursion: O(n) - stack space
- Tabulation: O(n²) - for DP and split tables

## Project Structure

```
DP-visualizer/
├── index.html          # Main HTML structure
├── styles.css          # Styling and layout
├── app.js              # Visualization logic and algorithms
├── server.js           # Express server for serving the app
├── package.json        # Project dependencies
└── .gitignore          # Git ignore file
```

## Technologies Used

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Node.js, Express.js
- **Visualization**: Custom DOM-based rendering

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- Built for educational purposes to help students understand Dynamic Programming concepts
- Inspired by the need for interactive algorithm visualization tools

## Contact

Anuj Magar - [@anujmagar777](https://github.com/anujmagar777)

Project Link: [https://github.com/anujmagar777/DP-visualizer](https://github.com/anujmagar777/DP-visualizer)
