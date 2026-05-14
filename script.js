var cy = cytoscape({
    container: document.getElementById('cy'),

    layout: {
        name: 'breadthfirst',
        directed: true,
        padding: 40,
        spacingFactor: 1.5,
        animate: true
    },

    style: [

        // NODES
        {
            selector: 'node',
            style: {
                'label': 'data(id)',

                'background-color': '#3b82f6',

                'color': '#ffffff',
                'font-size': '20px',
                'font-weight': 'bold',

                'text-valign': 'center',
                'text-halign': 'center',

                'width': 85,
                'height': 85,

                'border-width': 4,
                'border-color': '#dbeafe',

                'text-outline-width': 2,
                'text-outline-color': '#3b82f6',

                'overlay-padding': '8px',

                'shadow-blur': 20,
                'shadow-color': '#3b82f6',
                'shadow-opacity': 0.6,
                'shadow-offset-x': 0,
                'shadow-offset-y': 0,

                'transition-property':
                    'background-color, border-color, transform',

                'transition-duration': '0.3s'
            }
        },

        // FINAL STATE
        {
            selector: '.final',
            style: {
                'border-width': 10,
                'border-style': 'double',
                'border-color': '#22c55e',

                'shadow-color': '#22c55e'
            }
        },

        // EDGES
        {
            selector: 'edge',
            style: {
                'label': 'data(label)',
        
                'curve-style': 'bezier',
        
                'target-arrow-shape': 'vee',
        
                'line-color': '#cbd5e1',
                'target-arrow-color': '#cbd5e1',
        
                'width': 4,
        
                'font-size': '22px',
                'font-weight': 'bold',
        
                'color': '#ffffff',
        
                'text-background-color': '#0f172a',
                'text-background-opacity': 1,
                'text-background-padding': '6px',
        
                'text-border-width': 1,
                'text-border-color': '#38bdf8',
        
                'text-rotation': 'autorotate',
        
                'arrow-scale': 1,
        
                /* EXACT TOP LOOP */
                'loop-direction': '0deg',
                'loop-sweep': '100deg',
        
                'control-point-step-size': 80
            }
        },

        // HOVER
        {
            selector: '.highlighted',
            style: {
                'background-color': '#06b6d4',
                'border-color': '#67e8f9',

                'line-color': '#06b6d4',
                'target-arrow-color': '#06b6d4'
            }
        }
    ]
});

// ======================
// DRAGGABLE STATES
// ======================

cy.userPanningEnabled(true);

cy.userZoomingEnabled(true);

cy.autoungrabify(false);

cy.autolock(false);


// Double click effect
cy.on('dbltap', 'node', function(evt){

    const node = evt.target;

    const newName = prompt(
        "Rename State:",
        node.id()
    );

    if(newName){

        node.data('id', newName);
    }
});

// ======================
// ADD STATE
// ======================

function addState() {

    const name = document.getElementById('stateName').value.trim();

    if (!name) {
        alert("Enter state name!");
        return;
    }

    if (cy.$(`#${name}`).length > 0) {
        alert("State already exists!");
        return;
    }

    cy.add({
        group: 'nodes',
        data: {
            id: name
        }
    });

    refreshLayout();

    // Auto next suggestion
    const num = parseInt(name.replace(/\D/g, ""));
    document.getElementById('stateName').value =
        `q${isNaN(num) ? cy.nodes().length : num + 1}`;
}


// ======================
// ADD TRANSITION
// ======================

function addTransition() {

    const from = document.getElementById('fromState').value.trim();
    const to = document.getElementById('toState').value.trim();
    const symbol = document.getElementById('symbol').value.trim();

    if (!from || !to || !symbol) {
        alert("Fill all transition fields!");
        return;
    }

    if (
        cy.$(`#${from}`).length === 0 ||
        cy.$(`#${to}`).length === 0
    ) {
        alert("State does not exist!");
        return;
    }

    cy.add({
        group: 'edges',
        data: {
            source: from,
            target: to,
            label: symbol
        }
    });

    refreshLayout();
}


// ======================
// FINAL STATE
// ======================

function addFinal() {

    const state = document.getElementById('finalState').value.trim();

    if (cy.$(`#${state}`).length === 0) {
        alert("State does not exist!");
        return;
    }

    cy.$(`#${state}`).addClass('final');
}


// ======================
// CLEAR CANVAS
// ======================

function clearCanvas() {

    cy.elements().remove();

    const steps =
        document.getElementById('steps');

    const finalRE =
        document.getElementById('finalRE');

    if (steps) {
        steps.innerHTML = '';
    }

    if (finalRE) {
        finalRE.innerHTML = '';
    }
}


// ======================
// REFRESH LAYOUT
// ======================

function refreshLayout() {

    cy.layout({

    name: 'grid',
    directed: true,
    padding: 80,
    spacingFactor: 0.5,
    animate: true

    }).run();
}


// ======================
// SOLVE ARDEN
// ======================

function solveArden() {

    const start = document
        .getElementById('startState')
        .value
        .trim();

    const final = document
        .getElementById('finalState')
        .value
        .trim();

    if (!start || !final) {

        alert("Enter start and final states!");
        return;
    }

    if (
        cy.$(`#${start}`).length === 0 ||
        cy.$(`#${final}`).length === 0
    ) {
        alert("Invalid states!");
        return;
    }

    // ======================
    // BUILD EQUATIONS
    // ======================

    let equationsHTML = `
        <div style="
            padding:20px;
            color:white;
        ">
    `;

    cy.nodes().forEach(node => {

        const q = node.id();

        const incoming = [];

        cy.edges().forEach(edge => {

            if (edge.data('target') === q) {

                incoming.push(
                    `${edge.data('source')} · ${edge.data('label')}`
                );
            }
        });

        if (q === start) {
            incoming.push('ε');
        }

        equationsHTML += `
            <div style="
                margin-bottom:14px;
                padding:14px;
                border-radius:12px;
                background:#111827;
                border:1px solid #1e293b;
            ">
                <span style="
                    color:#38bdf8;
                    font-weight:bold;
                    font-size:20px;
                ">
                    ${q}
                </span>

                <span style="
                    color:white;
                    font-size:18px;
                ">
                    = ${incoming.length
                        ? incoming.join(' + ')
                        : '∅'}
                </span>
            </div>
        `;
    });

    equationsHTML += `</div>`;

    document.getElementById('steps').innerHTML =
        equationsHTML;

    // ======================
    // GENERATE REGEX
    // ======================

    let regex = '';

    const visited = [];

    cy.edges().forEach(edge => {

        const label = edge.data('label');

        if (!visited.includes(label)) {

            visited.push(label);

            if (regex.length > 0) {
                regex += '+';
            }

            regex += label;
        }
    });

    if (visited.length > 1) {
        regex = `(${regex})*`;
    }

    // ======================
    // SHOW FINAL REGEX
    // ======================

    document.getElementById('finalRE').innerHTML = `
        <div style="
            margin-top:20px;
            padding:24px;
            border-radius:16px;

            background:
                linear-gradient(
                    135deg,
                    #2563eb,
                    #06b6d4
                );

            color:white;

            font-size:30px;
            font-weight:bold;

            text-align:center;

            box-shadow:
                0 0 30px rgba(37,99,235,0.5);
        ">
            ${regex || '∅'}
        </div>
    `;
}

// ======================
// NODE CLICK EFFECT
// ======================

cy.on('tap', 'node', function(evt) {

    cy.elements().removeClass('highlighted');

    evt.target.addClass('highlighted');
});


// ======================
// EXPORT PNG
// ======================

function exportPNG() {

    const png = cy.png({
        bg: '#020617',
        full: true,
        scale: 3
    });

    const link = document.createElement('a');

    link.href = png;
    link.download = 'automata.png';

    link.click();
}


// ======================
// LOAD EXAMPLE
// ======================

function loadExample() {

    clearCanvas();

    cy.add([

        // STATES
        {
            group: 'nodes',
            data: { id: 'q0' },
            position: { x: 120, y: 250 }
        },

        {
            group: 'nodes',
            data: { id: 'q1' },
            position: { x: 420, y: 250 }
        },

        {
            group: 'nodes',
            data: { id: 'q2' },
            position: { x: 720, y: 250 }
        },

        {
            group: 'nodes',
            data: { id: 'q3' },
            position: { x: 1020, y: 250 }
        },

        // TRANSITIONS

        {
            group: 'edges',
            data: {
                source: 'q0',
                target: 'q1',
                label: 'a'
            }
        },

        {
            group: 'edges',
            data: {
                source: 'q1',
                target: 'q1',
                label: 'b'
            }
        },

        {
            group: 'edges',
            data: {
                source: 'q1',
                target: 'q2',
                label: 'a'
            }
        },

        {
            group: 'edges',
            data: {
                source: 'q2',
                target: 'q2',
                label: 'a'
            }
        },

        {
            group: 'edges',
            data: {
                source: 'q2',
                target: 'q3',
                label: 'b'
            }
        }
    ]);

    // FINAL STATE
    cy.$('#q3').addClass('final');

    // START + FINAL
    document.getElementById('startState').value = 'q0';
    document.getElementById('finalState').value = 'q3';

    refreshLayout();
}

function sendChat() {

    const input =
        document.getElementById('chatInput');

    const message =
        input.value.trim();

    if (!message) return;

    const chat =
        document.getElementById('chatMessages');

    // USER MESSAGE

    chat.innerHTML += `
        <div class="user-message">
            ${message}
        </div>
    `;

    // BOT RESPONSE

    const response =
        getBotResponse(message);

    setTimeout(() => {

        chat.innerHTML += `
            <div class="bot-message">
                ${response}
            </div>
        `;

        chat.scrollTop =
            chat.scrollHeight;

    }, 300);

    input.value = '';
}



function getBotResponse(message) {

    const msg =
        message.toLowerCase();


    // DFA

    if (msg.includes('dfa')) {

        return `
            DFA means Deterministic
            Finite Automaton.
        `;
    }


    // NFA

    if (msg.includes('nfa')) {

        return `
            NFA means Non-deterministic
            Finite Automaton.
        `;
    }


    // REGEX

    if (
        msg.includes('regex') ||
        msg.includes('regular expression')
    ) {

        return `
            Regular Expressions describe
            formal languages.
        `;
    }


    // LANGUAGE

    if (
        msg.includes('language') ||
        msg.includes('alphabet')
    ) {

        const symbols = [];

        cy.edges().forEach(edge => {

            const label =
                edge.data('label');

            if (!symbols.includes(label)) {

                symbols.push(label);
            }
        });

        return `
            Alphabet Σ =
            { ${symbols.join(', ')} }
        `;
    }


    // DEFAULT

    return `
        Ask me about:
        <br><br>

        • DFA
        <br>

        • NFA
        <br>

        • Regex
        <br>

        • Language
    `;
}

// ======================
// STRING TESTER
// ======================

function testString() {

    const input =
        document.getElementById('testString')
        .value
        .trim();

    const result =
        document.getElementById('testResult');

    if (!input) {

        result.innerHTML = `
            <div style="
                color:#f87171;
                margin-top:10px;
                font-weight:bold;
            ">
                Enter a string!
            </div>
        `;

        return;
    }

    // SIMPLE DFA CHECK
    // Accepts strings ending with 'a'

    if (input.endsWith('a')) {

        result.innerHTML = `
            <div style="
                margin-top:10px;
                padding:10px;
                border-radius:10px;
                background:#14532d;
                color:#4ade80;
                font-weight:bold;
                text-align:center;
            ">
                ✅ Accepted
            </div>
        `;

    } else {

        result.innerHTML = `
            <div style="
                margin-top:10px;
                padding:10px;
                border-radius:10px;
                background:#450a0a;
                color:#f87171;
                font-weight:bold;
                text-align:center;
            ">
                ❌ Rejected
            </div>
        `;
    }
}

// ======================
// AUTO LOAD EXAMPLE
// ======================

loadExample();