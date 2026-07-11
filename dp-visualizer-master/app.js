// Dynamic Programming Visualizer - Main Application
class DPVisualizer {
    constructor() {
        this.currentAlgorithm = 'lcs';
        this.currentMode = 'recursion';
        this.steps = [];
        this.currentStepIndex = -1;
        this.isPlaying = false;
        this.playInterval = null;
        this.speed = 800;
        this.treeScale = 1;

        this.initializeEventListeners();
        this.initializeTreeZoom();
        this.updateModeOptions();
    }

    initializeEventListeners() {
        document.getElementById('algorithm-select').addEventListener('change', (e) => {
            this.currentAlgorithm = e.target.value;
            this.updateModeOptions();
            this.updateInputPlaceholder();
        });

        document.getElementById('mode-select').addEventListener('change', (e) => {
            this.currentMode = e.target.value;
        });

        document.getElementById('visualize-btn').addEventListener('click', () => {
            this.visualize();
        });

        document.getElementById('play-btn').addEventListener('click', () => {
            this.togglePlay();
        });

        document.getElementById('prev-btn').addEventListener('click', () => {
            this.previousStep();
        });

        document.getElementById('next-btn').addEventListener('click', () => {
            this.nextStep();
        });

        document.getElementById('speed-slider').addEventListener('input', (e) => {
            this.speed = parseInt(e.target.value);
            document.getElementById('speed-value').textContent = `${this.speed}ms`;
            if (this.isPlaying) {
                this.stopPlay();
                this.startPlay();
            }
        });

        document.getElementById('tree-zoom-in').addEventListener('click', () => {
            this.adjustTreeZoom(0.2);
        });

        document.getElementById('tree-zoom-out').addEventListener('click', () => {
            this.adjustTreeZoom(-0.2);
        });

        // Allow Enter key to trigger visualization
        document.getElementById('input-value').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.visualize();
            }
        });
    }

    initializeTreeZoom() {
        this.setTreeZoom(this.treeScale);
    }

// Replace the existing setTreeZoom function
  setTreeZoom(scale) {
    const container = document.getElementById('tree-container');
    const zoomLabel = document.getElementById('tree-zoom-level');
    if (!container || !zoomLabel) return;
    
    this.treeScale = Math.min(2, Math.max(0.25, scale));
    
    // 🔥 CRITICAL FIX: Use CSS 'zoom' instead of 'transform: scale()'
    // 'zoom' scales the actual layout dimensions, which fixes the scrollbars and centering!
    container.style.zoom = this.treeScale;
    
    zoomLabel.textContent = `${Math.round(this.treeScale * 100)}%`;
    this.centerTree();
}

autoFitTree() {
    const scrollArea = document.getElementById('tree-scroll-area');
    const container = document.getElementById('tree-container');
    if (!scrollArea || !container) return;

    // Because we use 'zoom', scrollArea.scrollWidth now correctly reflects the ZOOMED visual width!
    const currentVisualWidth = scrollArea.scrollWidth;
    const viewWidth = scrollArea.clientWidth - 20; // 20px buffer for scrollbar/padding

    if (currentVisualWidth > 0 && viewWidth > 0) {
        let targetZoom = this.treeScale;
        
        if (currentVisualWidth > viewWidth) {
            // Tree is too wide, shrink zoom to fit
            const shrinkRatio = viewWidth / currentVisualWidth;
            targetZoom = this.treeScale * shrinkRatio;
        } else {
            // Tree fits, try to zoom back in to fill the screen (up to 100%)
            const expandRatio = viewWidth / currentVisualWidth;
            targetZoom = Math.min(1.0, this.treeScale * expandRatio);
        }
        
        // Clamp between 25% and 200%
        targetZoom = Math.min(2, Math.max(0.25, targetZoom));

        // Only apply if the change is noticeable (prevents micro-jittering)
        if (Math.abs(targetZoom - this.treeScale) > 0.02) {
            this.setTreeZoom(targetZoom);
            return; // setTreeZoom handles centering
        }
    }

    // If it fits perfectly or no zoom change was needed, just ensure it's centered
    this.centerTree();
}
    adjustTreeZoom(delta) {
        this.setTreeZoom(this.treeScale + delta);
    }

    updateModeOptions() {
        const modeSelect = document.getElementById('mode-select');
        modeSelect.innerHTML = '';

        const modes = {
            lcs: ['recursion', 'memoization', 'tabulation'],
            mcm: ['recursion', 'tabulation']
        };

        const modeNames = {
            recursion: 'Recursion',
            memoization: 'Memoization (Top-Down)',
            tabulation: 'Tabulation (Bottom-Up)'
        };

        modes[this.currentAlgorithm].forEach(mode => {
            const option = document.createElement('option');
            option.value = mode;
            option.textContent = modeNames[mode];
            modeSelect.appendChild(option);
        });

        this.currentMode = modes[this.currentAlgorithm][0];
    }

    updateInputPlaceholder() {
        const input = document.getElementById('input-value');
        const helpText = document.getElementById('input-help');
        const placeholders = {
            lcs: 'e.g., AC,TAGC',
            mcm: 'e.g., 5,4,6,2,7'
        };
        const helpTexts = {
            lcs: 'Enter two strings separated by comma (e.g., ACT,RACE)',
            mcm: 'Enter matrix dimensions separated by comma (e.g., 5,4,4,2,7)'
        };
        input.placeholder = placeholders[this.currentAlgorithm];
        helpText.innerHTML = `<p>${helpTexts[this.currentAlgorithm]}</p>`;
    }

    visualize() {
        const input = document.getElementById('input-value').value.trim();
        if (!input) {
            alert('Please enter an input value');
            return;
        }

        this.stopPlay();
        this.currentStepIndex = -1;

        switch (this.currentAlgorithm) {
            case 'lcs':
                this.visualizeLCS(input);
                break;
            case 'mcm':
                this.visualizeMCM(input);
                break;
            default:
                alert('Please select a valid algorithm');
                return;
        }

        if (this.steps.length > 0) {
            this.nextStep();
        }
    }

    // ==================== LCS ====================
    visualizeLCS(input) {
        const parts = input.split(',').map(s => s.trim());
        if (parts.length !== 2) {
            alert('Please enter two strings separated by comma (e.g., AC,TAGC)');
            return;
        }

        const X = parts[0];
        const Y = parts[1];

        const codeLines = [
            'def lcs(X, Y, m, n):',
            '    if m == len(X) or n == len(Y):',
            '        return 0',
            '    elif X[m] == Y[n]:',
            '        return 1 + lcs(X, Y, m+1, n+1)',
            '    else:',
            '        return max(lcs(X, Y, m, n+1), lcs(X, Y, m+1, n))'
        ];

        if (this.currentMode === 'recursion') {
            this.steps = this.generateLCSRecursionSteps(X, Y, codeLines);
        } else if (this.currentMode === 'memoization') {
            this.steps = this.generateLCSMemoizationSteps(X, Y, codeLines);
        } else {
            this.steps = this.generateLCSTabulationSteps(X, Y, codeLines);
        }

        this.updateStepCounter();
    }

    generateLCSRecursionSteps(X, Y, codeLines) {
        const steps = [];
        const tree = { value: `lcs(0,0)`, children: [], state: 'active', line: 0, x: X[0], y: Y[0] };

        function buildTree(node, m, n, depth) {
            if (m === X.length || n === Y.length) {
                node.result = 0;
                node.state = 'completed';
                node.line = 1;
                steps.push({
                    tree: JSON.parse(JSON.stringify(tree)),
                    table: null,
                    codeLine: 1,
                    info: `Base case: reached end of string, return 0`,
                    highlightNodes: [node.value],
                    comparison: `X[${m}] (out of bounds) or Y[${n}] (out of bounds)`
                });
                return 0;
            }

            node.x = X[m];
            node.y = Y[n];

            if (X[m] === Y[n]) {
                node.state = 'active';
                steps.push({
                    tree: JSON.parse(JSON.stringify(tree)),
                    table: null,
                    codeLine: 3,
                    info: `Match! X[${m}] = '${X[m]}' == Y[${n}] = '${Y[n]}'`,
                    highlightNodes: [node.value],
                    comparison: `X[${m}] = '${X[m]}', Y[${n}] = '${Y[n]}'`
                });

                const child = { value: `lcs(${m+1},${n+1})`, children: [], state: 'unvisited', line: 3 };
                node.children = [child];

                child.state = 'active';
                steps.push({
                    tree: JSON.parse(JSON.stringify(tree)),
                    table: null,
                    codeLine: 4,
                    info: `Take match: 1 + lcs(${m+1}, ${n+1})`,
                    highlightNodes: [child.value],
                    comparison: `X[${m}] = '${X[m]}', Y[${n}] = '${Y[n]}'`
                });

                const result = 1 + buildTree(child, m + 1, n + 1, depth + 1);
                child.state = 'completed';
                child.result = result - 1;

                node.result = result;
                node.state = 'completed';
                node.line = 4;

                steps.push({
                    tree: JSON.parse(JSON.stringify(tree)),
                    table: null,
                    codeLine: 4,
                    info: `lcs(${m},${n}) = 1 + ${result-1} = ${result}`,
                    highlightNodes: [node.value],
                    comparison: `X[${m}] = '${X[m]}', Y[${n}] = '${Y[n]}'`
                });

                return result;
            } else {
                node.state = 'active';
                steps.push({
                    tree: JSON.parse(JSON.stringify(tree)),
                    table: null,
                    codeLine: 5,
                    info: `No match: X[${m}] = '${X[m]}' != Y[${n}] = '${Y[n]}'`,
                    highlightNodes: [node.value],
                    comparison: `X[${m}] = '${X[m]}', Y[${n}] = '${Y[n]}'`
                });

                const leftChild = { value: `lcs(${m},${n+1})`, children: [], state: 'unvisited', line: 6 };
                const rightChild = { value: `lcs(${m+1},${n})`, children: [], state: 'unvisited', line: 6 };
                node.children = [leftChild, rightChild];

                leftChild.state = 'active';
                steps.push({
                    tree: JSON.parse(JSON.stringify(tree)),
                    table: null,
                    codeLine: 6,
                    info: `Try skip Y[${n}]: lcs(${m}, ${n+1})`,
                    highlightNodes: [leftChild.value],
                    comparison: `X[${m}] = '${X[m]}', Y[${n}] = '${Y[n]}'`
                });

                const leftResult = buildTree(leftChild, m, n + 1, depth + 1);
                leftChild.state = 'completed';
                leftChild.result = leftResult;

                rightChild.state = 'active';
                steps.push({
                    tree: JSON.parse(JSON.stringify(tree)),
                    table: null,
                    codeLine: 6,
                    info: `Try skip X[${m}]: lcs(${m+1}, ${n})`,
                    highlightNodes: [rightChild.value],
                    comparison: `X[${m}] = '${X[m]}', Y[${n}] = '${Y[n]}'`
                });

                const rightResult = buildTree(rightChild, m + 1, n, depth + 1);
                rightChild.state = 'completed';
                rightChild.result = rightResult;

                const result = Math.max(leftResult, rightResult);
                node.result = result;
                node.state = 'completed';
                node.line = 6;

                steps.push({
                    tree: JSON.parse(JSON.stringify(tree)),
                    table: null,
                    codeLine: 6,
                    info: `lcs(${m},${n}) = max(${leftResult}, ${rightResult}) = ${result}`,
                    highlightNodes: [node.value],
                    comparison: `X[${m}] = '${X[m]}', Y[${n}] = '${Y[n]}'`
                });

                return result;
            }
        }

        buildTree(tree, 0, 0, 0);

        tree.state = 'completed';
        steps.push({
            tree: JSON.parse(JSON.stringify(tree)),
            table: null,
            codeLine: 6,
            info: `Final Result: LCS length = ${tree.result}`,
            highlightNodes: [tree.value],
            comparison: `X = "${X}", Y = "${Y}"`
        });

        return steps;
    }

    generateLCSMemoizationSteps(X, Y, codeLines) {
        const steps = [];
        const memo = Array(X.length + 1).fill(null).map(() => Array(Y.length + 1).fill(null));
        const tree = { value: `lcs(0,0)`, children: [], state: 'active', line: 0 };

        function buildTree(node, m, n, depth) {
            if (memo[m][n] !== null) {
                node.state = 'completed';
                node.result = memo[m][n];
                node.line = 1;
                steps.push({
                    tree: JSON.parse(JSON.stringify(tree)),
                    table: memo.map(row => [...row]),
                    codeLine: 1,
                    info: `Memo[${m}][${n}] = ${memo[m][n]} (already computed)`,
                    highlightNodes: [node.value],
                    highlightTable: [[m, n]],
                    comparison: `X[${m}] (cached) or Y[${n}] (cached)`
                });
                return memo[m][n];
            }

            if (m === X.length || n === Y.length) {
                memo[m][n] = 0;
                node.result = 0;
                node.state = 'completed';
                node.line = 1;
                steps.push({
                    tree: JSON.parse(JSON.stringify(tree)),
                    table: memo.map(row => [...row]),
                    codeLine: 1,
                    info: `Base case: reached end, memo[${m}][${n}] = 0`,
                    highlightNodes: [node.value],
                    highlightTable: [[m, n]],
                    comparison: `X[${m}] (out of bounds) or Y[${n}] (out of bounds)`
                });
                return 0;
            }

            node.x = X[m];
            node.y = Y[n];

            if (X[m] === Y[n]) {
                node.state = 'active';
                steps.push({
                    tree: JSON.parse(JSON.stringify(tree)),
                    table: memo.map(row => [...row]),
                    codeLine: 3,
                    info: `Match! X[${m}] = '${X[m]}' == Y[${n}] = '${Y[n]}'`,
                    highlightNodes: [node.value],
                    highlightTable: [[m, n]],
                    comparison: `X[${m}] = '${X[m]}', Y[${n}] = '${Y[n]}'`
                });

                const child = { value: `lcs(${m+1},${n+1})`, children: [], state: 'unvisited', line: 3 };
                node.children = [child];

                child.state = 'active';
                steps.push({
                    tree: JSON.parse(JSON.stringify(tree)),
                    table: memo.map(row => [...row]),
                    codeLine: 4,
                    info: `Take match: 1 + lcs(${m+1}, ${n+1})`,
                    highlightNodes: [child.value],
                    highlightTable: [[m, n]],
                    comparison: `X[${m}] = '${X[m]}', Y[${n}] = '${Y[n]}'`
                });

                const result = 1 + buildTree(child, m + 1, n + 1, depth + 1);
                child.state = 'completed';
                child.result = result - 1;

                memo[m][n] = result;
                node.result = result;
                node.state = 'completed';
                node.line = 4;

                steps.push({
                    tree: JSON.parse(JSON.stringify(tree)),
                    table: memo.map(row => [...row]),
                    codeLine: 4,
                    info: `lcs(${m},${n}) = 1 + ${result-1} = ${result}, stored in memo`,
                    highlightNodes: [node.value],
                    highlightTable: [[m, n]],
                    comparison: `X[${m}] = '${X[m]}', Y[${n}] = '${Y[n]}'`
                });

                return result;
            } else {
                node.state = 'active';
                steps.push({
                    tree: JSON.parse(JSON.stringify(tree)),
                    table: memo.map(row => [...row]),
                    codeLine: 5,
                    info: `No match: X[${m}] = '${X[m]}' != Y[${n}] = '${Y[n]}'`,
                    highlightNodes: [node.value],
                    highlightTable: [[m, n]],
                    comparison: `X[${m}] = '${X[m]}', Y[${n}] = '${Y[n]}'`
                });

                const leftChild = { value: `lcs(${m},${n+1})`, children: [], state: 'unvisited', line: 6 };
                const rightChild = { value: `lcs(${m+1},${n})`, children: [], state: 'unvisited', line: 6 };
                node.children = [leftChild, rightChild];

                leftChild.state = 'active';
                steps.push({
                    tree: JSON.parse(JSON.stringify(tree)),
                    table: memo.map(row => [...row]),
                    codeLine: 6,
                    info: `Try skip Y[${n}]: lcs(${m}, ${n+1})`,
                    highlightNodes: [leftChild.value],
                    highlightTable: [[m, n]],
                    comparison: `X[${m}] = '${X[m]}', Y[${n}] = '${Y[n]}'`
                });

                const leftResult = buildTree(leftChild, m, n + 1, depth + 1);
                leftChild.state = 'completed';
                leftChild.result = leftResult;

                rightChild.state = 'active';
                steps.push({
                    tree: JSON.parse(JSON.stringify(tree)),
                    table: memo.map(row => [...row]),
                    codeLine: 6,
                    info: `Try skip X[${m}]: lcs(${m+1}, ${n})`,
                    highlightNodes: [rightChild.value],
                    highlightTable: [[m, n]],
                    comparison: `X[${m}] = '${X[m]}', Y[${n}] = '${Y[n]}'`
                });

                const rightResult = buildTree(rightChild, m + 1, n, depth + 1);
                rightChild.state = 'completed';
                rightChild.result = rightResult;

                const result = Math.max(leftResult, rightResult);
                memo[m][n] = result;
                node.result = result;
                node.state = 'completed';
                node.line = 6;

                steps.push({
                    tree: JSON.parse(JSON.stringify(tree)),
                    table: memo.map(row => [...row]),
                    codeLine: 6,
                    info: `lcs(${m},${n}) = max(${leftResult}, ${rightResult}) = ${result}, stored in memo`,
                    highlightNodes: [node.value],
                    highlightTable: [[m, n]],
                    comparison: `X[${m}] = '${X[m]}', Y[${n}] = '${Y[n]}'`
                });

                return result;
            }
        }

        buildTree(tree, 0, 0, 0);

        tree.state = 'completed';
        steps.push({
            tree: JSON.parse(JSON.stringify(tree)),
            table: memo.map(row => [...row]),
            codeLine: 6,
            info: `Final Result: LCS length = ${tree.result}`,
            highlightNodes: [tree.value],
            highlightTable: [[X.length, Y.length]],
            comparison: `X = "${X}", Y = "${Y}"`
        });

        return steps;
    }

    generateLCSTabulationSteps(X, Y, codeLines) {
        const steps = [];
        const m = X.length + 1;  // rows (for string X)
        const n = Y.length + 1;  // cols (for string Y)
        const arr = Array(m).fill(null).map(() => Array(n).fill(0));

        // Create headers properly as arrays
        const rowHeaders = ['', ...X.split('')];
        const colHeaders = ['', ...Y.split('')];

        steps.push({
            tree: null,
            table: arr.map(row => [...row]),
            codeLine: 2,
            info: `Initialize ${m}x${n} table with zeros`,
            highlightTable: [],
            tableHeaders: { rows: rowHeaders, cols: colHeaders }
        });

        for (let i = 1; i < m; i++) {
            for (let j = 1; j < n; j++) {
                if (X[i-1] === Y[j-1]) {
                    steps.push({
                        tree: null,
                        table: arr.map(row => [...row]),
                        codeLine: 4,
                        info: `Match! X[${i-1}] = '${X[i-1]}' == Y[${j-1}] = '${Y[j-1]}'`,
                        highlightTable: [[i, j], [i-1, j-1]],
                        tableHeaders: { rows: rowHeaders, cols: colHeaders }
                    });

                    arr[i][j] = 1 + arr[i-1][j-1];

                    steps.push({
                        tree: null,
                        table: arr.map(row => [...row]),
                        codeLine: 4,
                        info: `arr[${i}][${j}] = 1 + arr[${i-1}][${j-1}] = 1 + ${arr[i-1][j-1]} = ${arr[i][j]}`,
                        highlightTable: [[i, j], [i-1, j-1]],
                        tableHeaders: { rows: rowHeaders, cols: colHeaders }
                    });
                } else {
                    steps.push({
                        tree: null,
                        table: arr.map(row => [...row]),
                        codeLine: 5,
                        info: `No match: X[${i-1}] = '${X[i-1]}' != Y[${j-1}] = '${Y[j-1]}'`,
                        highlightTable: [[i, j], [i-1, j], [i, j-1]],
                        tableHeaders: { rows: rowHeaders, cols: colHeaders }
                    });

                    arr[i][j] = Math.max(arr[i-1][j], arr[i][j-1]);

                    steps.push({
                        tree: null,
                        table: arr.map(row => [...row]),
                        codeLine: 5,
                        info: `arr[${i}][${j}] = max(arr[${i-1}][${j}]=${arr[i-1][j]}, arr[${i}][${j-1}]=${arr[i][j-1]}) = ${arr[i][j]}`,
                        highlightTable: [[i, j], [i-1, j], [i, j-1]],
                        tableHeaders: { rows: rowHeaders, cols: colHeaders }
                    });
                }
            }
        }

        steps.push({
            tree: null,
            table: arr.map(row => [...row]),
            codeLine: 6,
            info: `Final Result: LCS length = ${arr[m-1][n-1]}`,
            highlightTable: [[m-1, n-1]],
            tableHeaders: { rows: rowHeaders, cols: colHeaders }
        });

        return steps;
    }

    // ==================== MATRIX CHAIN MULTIPLICATION ====================
    visualizeMCM(input) {
        const parts = input.split(',').map(s => parseInt(s.trim()));
        if (parts.some(isNaN) || parts.length < 2) {
            alert('Please enter valid dimensions (e.g., 5,4,6,2,7)');
            return;
        }

        const p = parts;
        const n = p.length - 1;

        const codeLines = [
            'def matrix_chain(p):',
            '    n = len(p) - 1',
            '    m = [[0 for i in range(n)] for j in range(n)]',
            '    s = [[0 for i in range(n-1)] for j in range(n-1)]',
            '    for l in range(2, n+1):',
            '        for i in range(0, n-l+1):',
            '            j = i + l - 1',
            '            m[i][j] = infinity',
            '            for k in range(i, j):',
            '                q = m[i][k] + m[k+1][j] + p[i]*p[k+1]*p[j+1]',
            '                if q < m[i][j]:',
            '                    m[i][j] = q',
            '                    s[i][j-1] = k',
            '    return m, s'
        ];

        if (this.currentMode === 'recursion') {
            this.steps = this.generateMCMRecursionSteps(p, codeLines);
        } else {
            this.steps = this.generateMCMSteps(p, codeLines);
        }
        this.updateStepCounter();
    }

    generateMCMRecursionSteps(p, codeLines) {
        const steps = [];
        const n = p.length - 1;
        const tree = { value: `A1...A${n}`, children: [], state: 'active', line: 0 };

        function buildTree(node, i, j, depth) {
            if (i === j) {
                node.result = 0;
                node.state = 'completed';
                node.line = 2;
                steps.push({
                    tree: JSON.parse(JSON.stringify(tree)),
                    table: null,
                    codeLine: 2,
                    info: `Base case: Single matrix A${i+1}, cost = 0`,
                    highlightNodes: [node.value]
                });
                return 0;
            }

            node.state = 'active';
            steps.push({
                tree: JSON.parse(JSON.stringify(tree)),
                table: null,
                codeLine: 8,
                info: `Computing cost for A${i+1}...A${j+1}`,
                highlightNodes: [node.value]
            });

            let minCost = Infinity;
            let bestK = i;

            for (let k = i; k < j; k++) {
                const leftChild = { value: `A${i+1}...A${k+1}`, children: [], state: 'unvisited', line: 9 };
                const rightChild = { value: `A${k+2}...A${j+1}`, children: [], state: 'unvisited', line: 9 };
                node.children = [leftChild, rightChild];

                steps.push({
                    tree: JSON.parse(JSON.stringify(tree)),
                    table: null,
                    codeLine: 9,
                    info: `Try split at k=${k}: (A${i+1}...A${k+1}) × (A${k+2}...A${j+1})`,
                    highlightNodes: [leftChild.value, rightChild.value]
                });

                const leftCost = buildTree(leftChild, i, k, depth + 1);
                leftChild.state = 'completed';
                leftChild.result = leftCost;

                const rightCost = buildTree(rightChild, k + 1, j, depth + 1);
                rightChild.state = 'completed';
                rightChild.result = rightCost;

                const cost = leftCost + rightCost + p[i] * p[k+1] * p[j+1];

                steps.push({
                    tree: JSON.parse(JSON.stringify(tree)),
                    table: null,
                    codeLine: 10,
                    info: `Cost = ${leftCost} + ${rightCost} + ${p[i]}×${p[k+1]}×${p[j+1]} = ${cost}`,
                    highlightNodes: [node.value]
                });

                if (cost < minCost) {
                    minCost = cost;
                    bestK = k;
                }
            }

            node.result = minCost;
            node.state = 'completed';
            node.line = 11;

            steps.push({
                tree: JSON.parse(JSON.stringify(tree)),
                table: null,
                codeLine: 11,
                info: `Minimum cost for A${i+1}...A${j+1} = ${minCost} (split at k=${bestK})`,
                highlightNodes: [node.value]
            });

            return minCost;
        }

        buildTree(tree, 0, n - 1, 0);

        tree.state = 'completed';
        steps.push({
            tree: JSON.parse(JSON.stringify(tree)),
            table: null,
            codeLine: 13,
            info: `Final Result: Minimum cost = ${tree.result}`,
            highlightNodes: [tree.value]
        });

        return steps;
    }

    generateMCMSteps(p, codeLines) {
        const steps = [];
        const n = p.length - 1;
        const m = Array(n).fill(null).map(() => Array(n).fill(0));
        const s = Array(n - 1).fill(null).map(() => Array(n - 1).fill(0));

        steps.push({
            tree: null,
            table: { m: m.map(row => [...row]), s: s.map(row => [...row]) },
            codeLine: 1,
            info: `Initialize matrices for ${n} matrices`,
            highlightTable: [],
            tableHeaders: { rows: Array.from({length: n}, (_, i) => `A${i+1}`), cols: Array.from({length: n}, (_, i) => `A${i+1}`) }
        });

        for (let l = 2; l <= n; l++) {
            steps.push({
                tree: null,
                table: { m: m.map(row => [...row]), s: s.map(row => [...row]) },
                codeLine: 4,
                info: `Chain length = ${l}`,
                highlightTable: [],
                tableHeaders: { rows: Array.from({length: n}, (_, i) => `A${i+1}`), cols: Array.from({length: n}, (_, i) => `A${i+1}`) }
            });

            for (let i = 0; i <= n - l; i++) {
                const j = i + l - 1;

                steps.push({
                    tree: null,
                    table: { m: m.map(row => [...row]), s: s.map(row => [...row]) },
                    codeLine: 5,
                    info: `Computing m[${i}][${j}] for A${i+1}...A${j+1}`,
                    highlightTable: [[i, j]],
                    tableHeaders: { rows: Array.from({length: n}, (_, i) => `A${i+1}`), cols: Array.from({length: n}, (_, i) => `A${i+1}`) }
                });

                m[i][j] = Infinity;

                for (let k = i; k < j; k++) {
                    const q = m[i][k] + m[k+1][j] + p[i] * p[k+1] * p[j+1];

                    steps.push({
                        tree: null,
                        table: { m: m.map(row => [...row]), s: s.map(row => [...row]) },
                        codeLine: 9,
                        info: `Try k=${k}: m[${i}][${k}] + m[${k+1}][${j}] + p[${i}]*p[${k+1}]*p[${j+1}] = ${m[i][k]} + ${m[k+1][j]} + ${p[i]}*${p[k+1]}*${p[j+1]} = ${q}`,
                        highlightTable: [[i, j], [i, k], [k+1, j]],
                        tableHeaders: { rows: Array.from({length: n}, (_, i) => `A${i+1}`), cols: Array.from({length: n}, (_, i) => `A${i+1}`) }
                    });

                    if (q < m[i][j]) {
                        m[i][j] = q;
                        if (k < n - 1) {
                            s[i][k] = k;
                        }

                        steps.push({
                            tree: null,
                            table: { m: m.map(row => [...row]), s: s.map(row => [...row]) },
                            codeLine: 11,
                            info: `New minimum! m[${i}][${j}] = ${q}, split at k=${k}`,
                            highlightTable: [[i, j], [i, k], [k+1, j]],
                            tableHeaders: { rows: Array.from({length: n}, (_, i) => `A${i+1}`), cols: Array.from({length: n}, (_, i) => `A${i+1}`) }
                        });
                    }
                }
            }
        }

        steps.push({
            tree: null,
            table: { m: m.map(row => [...row]), s: s.map(row => [...row]) },
            codeLine: 13,
            info: `Final Result: Minimum cost = ${m[0][n-1]}`,
            highlightTable: [[0, n-1]],
            tableHeaders: { rows: Array.from({length: n}, (_, i) => `A${i+1}`), cols: Array.from({length: n}, (_, i) => `A${i+1}`) }
        });

        return steps;
    }

    // ==================== PLAYBACK CONTROLS ====================
    togglePlay() {
        if (this.isPlaying) {
            this.stopPlay();
        } else {
            this.startPlay();
        }
    }

    startPlay() {
        if (this.currentStepIndex >= this.steps.length - 1) {
            this.currentStepIndex = -1;
        }

        this.isPlaying = true;
        document.getElementById('play-btn').textContent = '⏸';

        this.playInterval = setInterval(() => {
            if (this.currentStepIndex < this.steps.length - 1) {
                this.nextStep();
            } else {
                this.stopPlay();
            }
        }, this.speed);
    }

    stopPlay() {
        this.isPlaying = false;
        document.getElementById('play-btn').textContent = '▶';
        if (this.playInterval) {
            clearInterval(this.playInterval);
            this.playInterval = null;
        }
    }

    nextStep() {
        if (this.currentStepIndex < this.steps.length - 1) {
            this.currentStepIndex++;
            this.renderCurrentStep();
        }
    }

    previousStep() {
        if (this.currentStepIndex > 0) {
            this.currentStepIndex--;
            this.renderCurrentStep();
        }
    }

    updateStepCounter() {
        document.getElementById('total-steps').textContent = this.steps.length;
        document.getElementById('current-step').textContent = '0';
    }

    // ==================== RENDERING ====================
    renderCurrentStep() {
        if (this.currentStepIndex < 0 || this.currentStepIndex >= this.steps.length) return;

        const step = this.steps[this.currentStepIndex];
        document.getElementById('current-step').textContent = this.currentStepIndex + 1;

        this.highlightCodeLine(step.codeLine);

        const treeView = document.getElementById('tree-view');
        if (step.tree) {
            treeView.classList.remove('hidden');
            this.renderTree(step.tree, step.highlightNodes);
            
            // 🔥 CRITICAL FIX: Use setTimeout instead of requestAnimationFrame.
            // This ensures the flexbox layout has fully calculated after removing 'hidden'.
            setTimeout(() => {
                this.autoFitTree();
            }, 50); 
        } else {
            treeView.classList.add('hidden');
        }

        const tableView = document.getElementById('table-view');
        if (step.table) {
            tableView.classList.remove('hidden');
            this.renderTable(step.table, step.highlightTable, step.tableHeaders);
        } else {
            tableView.classList.add('hidden');
        }

        document.getElementById('step-info').innerHTML = `<p>${step.info}</p>`;
        if (step.comparison) {
            document.getElementById('step-info').innerHTML += `<p><strong>Comparison:</strong> ${step.comparison}</p>`;
        }
    }


    highlightCodeLine(lineNumber) {
        const codeDisplay = document.getElementById('code-display');
        const code = this.getCodeForAlgorithm();
        codeDisplay.innerHTML = code.map((line, index) => {
            let className = 'code-line';
            if (index === lineNumber) {
                className += ' active';
            } else if (index < lineNumber) {
                className += ' completed';
            }
            return `<span class="${className}">${line}</span>`;
        }).join('\n');
    }

    getCodeForAlgorithm() {
        const codes = {
            lcs: [
                'def lcs(X, Y, m, n):',
                '    if m == len(X) or n == len(Y):',
                '        return 0',
                '    elif X[m] == Y[n]:',
                '        return 1 + lcs(X, Y, m+1, n+1)',
                '    else:',
                '        return max(lcs(X, Y, m, n+1), lcs(X, Y, m+1, n))'
            ],
            mcm: [
                'def matrix_chain(p):',
                '    n = len(p) - 1',
                '    m = [[0 for i in range(n)] for j in range(n)]',
                '    s = [[0 for i in range(n-1)] for j in range(n-1)]',
                '    for l in range(2, n+1):',
                '        for i in range(0, n-l+1):',
                '            j = i + l - 1',
                '            m[i][j] = infinity',
                '            for k in range(i, j):',
                '                q = m[i][k] + m[k+1][j] + p[i]*p[k+1]*p[j+1]',
                '                if q < m[i][j]:',
                '                    m[i][j] = q',
                '                    s[i][j-1] = k',
                '    return m, s'
            ]
        };
        return codes[this.currentAlgorithm] || [];
    }

    renderTree(tree, highlightNodes = []) {
        const container = document.getElementById('tree-container');
        container.innerHTML = '';

        const treeElement = this.createTreeNode(tree, highlightNodes);
        container.appendChild(treeElement);
    }

    createTreeNode(node, highlightNodes = []) {
        const nodeDiv = document.createElement('div');
        nodeDiv.className = 'tree-node';

        const contentDiv = document.createElement('div');
        contentDiv.className = 'tree-node-content';

        let stateClass = 'unvisited';
        if (node.state === 'active') stateClass = 'active';
        else if (node.state === 'completed') stateClass = 'completed';

        contentDiv.classList.add(stateClass);

        let displayText = node.value;
        if (node.result !== undefined) {
            displayText += ` = ${node.result}`;
        }
        contentDiv.textContent = displayText;

        nodeDiv.appendChild(contentDiv);

        if (node.children && node.children.length > 0) {
            // Create children container with CSS-drawn connectors
            const childrenDiv = document.createElement('div');
            childrenDiv.className = 'tree-children';

            node.children.forEach(child => {
                const childNode = this.createTreeNode(child, highlightNodes);
                childrenDiv.appendChild(childNode);
            });

            nodeDiv.appendChild(childrenDiv);
        }

        return nodeDiv;
    }

    renderTable(table, highlightCells = [], headers = null) {
        const container = document.getElementById('table-container');
        container.innerHTML = '';

        console.log('renderTable called with:', table ? (table.m ? 'MCM' : Array.isArray(table) ? (Array.isArray(table[0]) ? '2D array' : '1D array') : 'unknown') : 'null');

        if (!table) {
            container.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 20px;">No table data available</p>';
            return;
        }

        if (table.m) {
            // MCM with two matrices
            console.log('Rendering MCM table');
            this.renderMCMTable(container, table, highlightCells, headers);
        } else if (Array.isArray(table) && Array.isArray(table[0])) {
            // 2D array (LCS)
            console.log('Rendering 2D table, dimensions:', table.length, 'x', table[0].length);
            this.render2DTable(container, table, highlightCells, headers);
        } else if (Array.isArray(table)) {
            // 1D array
            console.log('Rendering 1D table, length:', table.length);
            this.render1DTable(container, table, highlightCells);
        } else {
            console.error('Unknown table format:', table);
            container.innerHTML = '<p style="color: var(--danger-color); text-align: center; padding: 20px;">Error: Unknown table format</p>';
        }
    }

    render1DTable(container, arr, highlightCells = []) {
        const table = document.createElement('table');
        table.className = 'dp-table';

        const headerRow = document.createElement('tr');
        headerRow.innerHTML = '<th>Index</th>';
        arr.forEach((_, i) => {
            headerRow.innerHTML += `<th>${i}</th>`;
        });
        table.appendChild(headerRow);

        const valueRow = document.createElement('tr');
        valueRow.innerHTML = '<td class="row-label">Value</td>';
        arr.forEach((val, i) => {
            const td = document.createElement('td');
            td.textContent = val;
            if (highlightCells.includes(i)) {
                td.classList.add('highlight');
            } else if (val !== 0) {
                td.classList.add('completed');
            }
            valueRow.appendChild(td);
        });
        table.appendChild(valueRow);

        container.appendChild(table);
    }

    render2DTable(container, arr, highlightCells = [], headers = null) {
        try {
            console.log('render2DTable started');
            console.log('  arr exists:', !!arr);
            console.log('  arr is array:', Array.isArray(arr));
            console.log('  arr length:', arr ? arr.length : 'N/A');
            console.log('  headers:', headers);
            
            const table = document.createElement('table');
            table.className = 'dp-table';
            table.style.borderCollapse = 'collapse';
            table.style.width = '100%';

            // Header row
            const headerRow = document.createElement('tr');
            const cornerTh = document.createElement('th');
            cornerTh.textContent = '';
            cornerTh.style.padding = '10px';
            cornerTh.style.background = 'var(--bg-primary)';
            headerRow.appendChild(cornerTh);
            
            const numCols = (headers && headers.cols) ? headers.cols.length : (arr && arr[0] ? arr[0].length : 0);
            console.log('  numCols:', numCols);
            
            for (let j = 0; j < numCols; j++) {
                const th = document.createElement('th');
                th.textContent = (headers && headers.cols) ? headers.cols[j] : j;
                th.style.padding = '10px';
                th.style.background = 'var(--bg-primary)';
                th.style.color = 'var(--text-secondary)';
                headerRow.appendChild(th);
            }
            table.appendChild(headerRow);

            // Data rows
            const numRows = arr ? arr.length : 0;
            console.log('  numRows:', numRows);
            
            for (let i = 0; i < numRows; i++) {
                const tr = document.createElement('tr');
                
                // Row label
                const rowLabel = document.createElement('td');
                rowLabel.className = 'row-label';
                rowLabel.textContent = (headers && headers.rows) ? headers.rows[i] : i;
                rowLabel.style.padding = '10px';
                rowLabel.style.background = 'var(--bg-primary)';
                rowLabel.style.color = 'var(--text-secondary)';
                rowLabel.style.fontWeight = '600';
                tr.appendChild(rowLabel);

                // Data cells
                const row = arr[i];
                if (row) {
                    for (let j = 0; j < numCols; j++) {
                        const td = document.createElement('td');
                        const val = row[j];
                        td.textContent = val;
                        td.style.padding = '10px';
                        td.style.textAlign = 'center';
                        td.style.border = '1px solid var(--border-color)';
                        td.style.background = 'var(--bg-tertiary)';
                        td.style.color = 'var(--text-primary)';
                        
                        // Check if this cell is in highlightCells
                        const isHighlighted = highlightCells.some(cell => {
                            if (Array.isArray(cell) && cell.length >= 2) {
                                return cell[0] === i && cell[1] === j;
                            }
                            return false;
                        });
                        
                        if (isHighlighted) {
                            td.style.background = 'var(--cell-highlight)';
                            td.style.color = 'var(--bg-primary)';
                            td.style.fontWeight = '700';
                            td.style.transform = 'scale(1.1)';
                            td.style.boxShadow = '0 0 15px rgba(245, 158, 11, 0.5)';
                            td.style.zIndex = '10';
                            td.style.position = 'relative';
                        } else if (val !== 0) {
                            td.style.background = 'var(--cell-completed)';
                            td.style.color = 'var(--bg-primary)';
                        }
                        
                        tr.appendChild(td);
                    }
                }

                table.appendChild(tr);
            }

            container.appendChild(table);
            console.log('render2DTable completed successfully');
        } catch (error) {
            console.error('Error in render2DTable:', error);
            container.innerHTML = `<p style="color: #ef4444; padding: 20px; text-align: center;">Error rendering table: ${error.message}</p>`;
        }
    }

    renderMCMTable(container, tables, highlightCells = [], headers = null) {
        const wrapper = document.createElement('div');

        // Cost matrix
        const costHeader = document.createElement('h4');
        costHeader.textContent = 'Cost Matrix (m)';
        costHeader.style.color = 'var(--text-primary)';
        costHeader.style.marginBottom = '10px';
        wrapper.appendChild(costHeader);

        const costTable = document.createElement('table');
        costTable.className = 'dp-table';

        const costHeaderRow = document.createElement('tr');
        costHeaderRow.innerHTML = '<th></th>';
        if (headers && headers.cols) {
            headers.cols.forEach(col => {
                costHeaderRow.innerHTML += `<th>${col}</th>`;
            });
        } else {
            tables.m[0].forEach((_, i) => {
                costHeaderRow.innerHTML += `<th>${i}</th>`;
            });
        }
        costTable.appendChild(costHeaderRow);

        tables.m.forEach((row, i) => {
            const tr = document.createElement('tr');
            if (headers && headers.rows) {
                tr.innerHTML = `<td class="row-label">${headers.rows[i]}</td>`;
            } else {
                tr.innerHTML = `<td class="row-label">${i}</td>`;
            }

            row.forEach((val, j) => {
                const td = document.createElement('td');
                td.textContent = val === Infinity ? '∞' : val;
                const isHighlighted = highlightCells.some(([r, c]) => r === i && c === j);
                if (isHighlighted) {
                    td.classList.add('highlight');
                } else if (val !== 0 && val !== Infinity) {
                    td.classList.add('completed');
                }
                tr.appendChild(td);
            });

            costTable.appendChild(tr);
        });

        wrapper.appendChild(costTable);

        // Split matrix
        const splitHeader = document.createElement('h4');
        splitHeader.textContent = 'Split Matrix (s)';
        splitHeader.style.color = 'var(--text-primary)';
        splitHeader.style.marginTop = '20px';
        splitHeader.style.marginBottom = '10px';
        wrapper.appendChild(splitHeader);

        if (tables.s && tables.s.length > 0) {
            const splitTable = document.createElement('table');
            splitTable.className = 'dp-table';

            const splitHeaderRow = document.createElement('tr');
            splitHeaderRow.innerHTML = '<th></th>';
            tables.s[0].forEach((_, i) => {
                splitHeaderRow.innerHTML += `<th>${i}</th>`;
            });
            splitTable.appendChild(splitHeaderRow);

            tables.s.forEach((row, i) => {
                const tr = document.createElement('tr');
                tr.innerHTML = `<td class="row-label">${i}</td>`;

                row.forEach((val, j) => {
                    const td = document.createElement('td');
                    td.textContent = val;
                    tr.appendChild(td);
                });

                splitTable.appendChild(tr);
            });

            wrapper.appendChild(splitTable);
        }

        container.appendChild(wrapper);
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    new DPVisualizer();
});