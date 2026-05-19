// 1. Core Form Element Selectors
const memberNameInput = document.getElementById('memberName');
const memberPhoneInput = document.getElementById('memberPhone');
const memberFeeInput = document.getElementById('memberFee');
const trainingTypeInput = document.getElementById('trainingType');
const planDurationInput = document.getElementById('planDuration');
const joinDateInput = document.getElementById('joinDate');
const paymentStatusInput = document.getElementById('paymentStatus');

// Conditional Fields
const conditionalPTFields = document.getElementById('conditionalPTFields');
const trainerNameInput = document.getElementById('trainerName');
const ptSessionsInput = document.getElementById('ptSessions');

// Table UI Links
const tableBody = document.getElementById('tableBody');
const totalCountEl = document.getElementById('totalCount');
const paidCountEl = document.getElementById('paidCount');
const pendingCountEl = document.getElementById('pendingCount');
const netProfitEl = document.getElementById('netProfit');

// Global navigation filter state
let currentFilter = 'all';

// 2. Load Core Data Engine from LocalStorage
let members = JSON.parse(localStorage.getItem('gymMembers')) || [];

// Operational Overhead Fixed Expenses
let expenses = [
    { name: "Rent & Electricity", amount: 15000 },
    { name: "Supplements/Maintenance", amount: 5000 }
];

// 3. UI Form Visibility Handler (Shows/Hides Trainer Inputs)
window.togglePTFields = function() {
    if (trainingTypeInput.value === 'PT') {
        conditionalPTFields.style.display = 'flex';
    } else {
        conditionalPTFields.style.display = 'none';
        trainerNameInput.value = '';
    }
};

// 4. Clean Calendar Expiry Projection Engine
function calculateDueDate(joiningDateStr, months) {
    if (!joiningDateStr) return 'N/A';
    const joiningDate = new Date(joiningDateStr);
    const planMonths = parseInt(months) || 1;
    
    joiningDate.setMonth(joiningDate.getMonth() + planMonths);
    
    const day = String(joiningDate.getDate()).padStart(2, '0');
    const month = String(joiningDate.getMonth() + 1).padStart(2, '0');
    const year = joiningDate.getFullYear();
    return `${day}-${month}-${year}`;
}

// 5. Update Financial Metrics & Profit Cards
function updateStats() {
    const totalMembers = members.length;
    const paidMembers = members.filter(m => m.status === 'Paid').length;
    const pendingMembers = members.filter(m => m.status === 'Pending').length;

    const totalRevenue = members
        .filter(m => m.status === 'Paid')
        .reduce((sum, m) => sum + parseFloat(m.fee || 0), 0);
        
    const totalExpenses = expenses.reduce((sum, e) => sum + parseFloat(e.amount || 0), 0);
    const netProfit = totalRevenue - totalExpenses;

    if (totalCountEl) totalCountEl.textContent = totalMembers;
    if (paidCountEl) paidCountEl.textContent = paidMembers;
    if (pendingCountEl) pendingCountEl.textContent = pendingMembers;
    
    if (netProfitEl) {
        netProfitEl.textContent = `₹${netProfit}`;
        netProfitEl.style.color = netProfit < 0 ? '#ff4444' : '#25D366';
    }
}

// 6. Main Database Rendering Function
function renderTable() {
    tableBody.innerHTML = '';

    // Apply active filter layer to arrays
    let filteredMembers = members;
    if (currentFilter === 'general') {
        filteredMembers = members.filter(m => m.trainingType === 'General');
    } else if (currentFilter === 'pt') {
        filteredMembers = members.filter(m => m.trainingType === 'PT');
    } else if (currentFilter === 'pending') {
        // NEW: Isolates members who haven't paid their fees yet
        filteredMembers = members.filter(m => m.status === 'Pending');
    }

    filteredMembers.forEach((member) => {
        const originalIndex = members.findIndex(m => m.name === member.name && m.phone === member.phone);
        const row = document.createElement('tr');
        const statusClass = member.status.toLowerCase(); 
        
        let trainerDisplay = "—";
        let sessionsDisplay = "—";
        let ptActionButton = "";

        // PT Data Generation layer
        if (member.trainingType === 'PT') {
            trainerDisplay = member.trainer || "Unassigned";
            if (parseInt(member.sessionsLeft) <= 0) {
                sessionsDisplay = `<span style="color: #ff4444; font-weight: bold;">0 / ${member.totalSessions} (Ended)</span>`;
                ptActionButton = `<div style="color: #ff4444; font-size: 0.75rem; font-weight: bold; margin-top: 4px; text-align: center;">⚠️ Renew PT</div>`;
            } else {
                let sessionColor = parseInt(member.sessionsLeft) <= 3 ? '#ffaa00' : '#fff';
                sessionsDisplay = `<span style="color: ${sessionColor};">${member.sessionsLeft} / ${member.totalSessions}</span>`;
                
                ptActionButton = `
                    <button onclick="consumeSession(${originalIndex})" style="background-color: #007bff; color: white; border: none; padding: 4px 8px; border-radius: 4px; cursor: pointer; font-size: 0.75rem; font-weight: bold; margin-top: 4px; display: block; width: 100%;">
                        🏋️ Log Workout
                    </button>
                `;
            }
        }

        // Action Cell Alerts & Reminders logic
        let membershipAction = '';
        if (member.status === 'Pending') {
            const message = `Hello ${member.name}, this is an automated reminder from IronBase Gym regarding your pending payment of ₹${member.fee}. Kindly clear it at your earliest convenience. Thank you!`;
            const encodedMessage = encodeURIComponent(message);
            const whatsappLink = `https://wa.me/91${member.phone}?text=${encodedMessage}`;

            membershipAction = `
                <a href="${whatsappLink}" target="_blank" class="alert-btn" style="background-color: #ff4444; color: white; padding: 4px 8px; border-radius: 4px; text-decoration: none; font-size: 0.75rem; font-weight: bold; display: block; text-align: center;">
                    ⚠ Alert
                </a>
            `;
        } else {
            const planDuration = member.plan || '1'; 
            const dueDate = calculateDueDate(member.date, planDuration);
            membershipAction = `
                <div style="display: flex; flex-direction: column; text-align: left;">
                    <span style="color: #25D366; font-weight: bold; font-size: 0.85rem;">✓ Active</span>
                    <span style="color: #aaa; font-size: 0.7rem;">Due: ${dueDate} (${planDuration}M)</span>
                </div>
            `;
        }

        // NEW: Action Control Row incorporating inline 3-dot dropdown logic
        const settingsMenuHtml = `
            <div class="dropdown" style="position: relative; display: inline-block; margin-top: 4px;">
                <button onclick="toggleDropdownMenu(${originalIndex}, event)" style="background: none; border: none; color: #aaa; font-size: 1.2rem; cursor: pointer; padding: 0 5px; width: 100%; text-align: center;">⋮</button>
                <div id="dropdown-${originalIndex}" style="display: none; position: absolute; right: 0; background-color: #222; min-width: 130px; box-shadow: 0px 8px 16px rgba(0,0,0,0.5); border: 1px solid #444; border-radius: 4px; z-index: 100;">
                    <a href="#" onclick="modifyMember(${originalIndex}, event)" style="color: white; padding: 8px 12px; text-decoration: none; display: block; font-size: 0.8rem; text-align: left;">✏️ Modify</a>
                    <a href="#" onclick="removeMember(${originalIndex}, event)" style="color: #ff4444; padding: 8px 12px; text-decoration: none; display: block; font-size: 0.8rem; text-align: left; border-top: 1px solid #333;">🗑️ Remove</a>
                </div>
            </div>
        `;

        row.innerHTML = `
            <td>${member.name}</td>
            <td>${member.phone}</td>
            <td>₹${member.fee}</td>
            <td><span class="status-badge ${statusClass}">${member.status}</span></td>
            <td><strong>${trainerDisplay}</strong></td>
            <td>${sessionsDisplay}</td>
            <td>
                <div style="display: flex; align-items: center; gap: 8px;">
                    <div style="display: flex; flex-direction: column; gap: 4px; min-width: 95px; flex-grow: 1;">
                        ${membershipAction}
                        ${ptActionButton}
                    </div>
                    ${settingsMenuHtml}
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });

    updateStats();
}

// NEW: 3-Dot Dropdown Toggler Logic
window.toggleDropdownMenu = function(index, event) {
    event.stopPropagation(); // Stops dropdown from instantly closing
    
    // Close any other open dropdowns first
    const openMenus = document.querySelectorAll('[id^="dropdown-"]');
    openMenus.forEach(menu => {
        if (menu.id !== `dropdown-${index}`) menu.style.display = 'none';
    });

    const menu = document.getElementById(`dropdown-${index}`);
    menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
};

// Global click event to shut down open action panels if user clicks elsewhere
document.addEventListener('click', function() {
    const openMenus = document.querySelectorAll('[id^="dropdown-"]');
    openMenus.forEach(menu => menu.style.display = 'none');
});

// NEW: Modify Membership Context Logic Engine
window.modifyMember = function(index, event) {
    event.preventDefault();
    const member = members[index];
    if (!member) return;

    // Prompt 1: Change Status
    const newStatus = confirm(`Current Status is "${member.status}". Switch to "${member.status === 'Paid' ? 'Pending' : 'Paid'}"?`) 
        ? (member.status === 'Paid' ? 'Pending' : 'Paid') 
        : member.status;

    // Prompt 2: Change Training Type
    let newType = member.trainingType;
    let newTrainer = member.trainer;
    let newSessions = member.totalSessions;
    let newSLeft = member.sessionsLeft;

    if (confirm(`Current Training Type is "${member.trainingType}". Do you want to switch it?`)) {
        newType = member.trainingType === 'General' ? 'PT' : 'General';
        if (newType === 'PT') {
            newTrainer = prompt("Enter Trainer Name:", "Coach Vikram") || "Unassigned Trainer";
            newSessions = parseInt(prompt("Enter Total PT Sessions:", "12")) || 12;
            newSLeft = newSessions;
        } else {
            newTrainer = "None";
            newSessions = 0;
            newSLeft = 0;
        }
    }

    // Prompt 3: Change Membership Plan Duration
    let newPlan = member.plan;
    if (confirm(`Current Plan is ${member.plan} Month(s). Do you want to modify the duration timeline?`)) {
        const selectPlan = prompt("Enter new plan duration (Choose: 1, 3, 6, or 12 months):", member.plan);
        if (['1', '3', '6', '12'].includes(selectPlan)) {
            newPlan = selectPlan;
        }
    }

    // Save modifications back to main structure array
    members[index] = {
        ...member,
        status: newStatus,
        trainingType: newType,
        trainer: newTrainer,
        totalSessions: newSessions,
        sessionsLeft: newSLeft,
        plan: newPlan
    };

    localStorage.setItem('gymMembers', JSON.stringify(members));
    renderTable();
};

// NEW: Remove Entry Module
window.removeMember = function(index, event) {
    event.preventDefault();
    if (confirm(`Are you absolutely sure you want to completely delete ${members[index].name} from the database?`)) {
        members.splice(index, 1);
        localStorage.setItem('gymMembers', JSON.stringify(members));
        renderTable();
    }
};

// 7. Core Interactive Action: Deduct 1 PT Workout Session
window.consumeSession = function(index) {
    if (members[index] && parseInt(members[index].sessionsLeft) > 0) {
        members[index].sessionsLeft = parseInt(members[index].sessionsLeft) - 1;
        localStorage.setItem('gymMembers', JSON.stringify(members));
        renderTable();
    }
};

// 8. Navigation Sorting Control Array Trigger
window.filterTable = function(filterType) {
    currentFilter = filterType;
    
    const btnAll = document.getElementById('navAll');
    const btnGen = document.getElementById('navGeneral');
    const btnPT = document.getElementById('navPT');
    const btnPending = document.getElementById('navPending'); // New Selection
    
    if (btnAll && btnGen && btnPT && btnPending) {
        [btnAll, btnGen, btnPT, btnPending].forEach(btn => {
            btn.style.backgroundColor = '#222';
            btn.style.color = '#fff';
            btn.style.border = '1px solid #444';
        });
        
        const activeBtn = document.getElementById(`nav${filterType.charAt(0).toUpperCase() + filterType.slice(1)}`);
        if(activeBtn) {
            activeBtn.style.backgroundColor = '#25D366';
            activeBtn.style.color = 'black';
            activeBtn.style.border = 'none';
        }
    }
    
    renderTable();
};

// 9. Process Submissions and Handle Object Additions
const mainRegisterBtn = document.querySelector('.input-group button');
if (mainRegisterBtn) {
    mainRegisterBtn.addEventListener('click', function(e) {
        const name = memberNameInput.value.trim();
        const phone = memberPhoneInput.value.trim();
        const fee = memberFeeInput.value.trim();
        const trainingType = trainingTypeInput.value;
        const plan = planDurationInput.value;
        const date = joinDateInput.value;
        const status = paymentStatusInput.value;

        if (!name || !fee || !date || !phone) {
            alert('Please fill out all mandatory inputs before registering!');
            return;
        }

        if (phone.length !== 10 || isNaN(phone)) {
            alert('Please map a valid 10-digit number structure.');
            return;
        }

        let trainer = "None";
        let sessions = 0;

        if (trainingType === 'PT') {
            trainer = trainerNameInput.value.trim() || "Unassigned Trainer";
            sessions = parseInt(ptSessionsInput.value) || 12;
        }

        const newMember = { 
            name, phone, fee, trainingType, plan, date, status, 
            trainer, sessionsLeft: sessions, totalSessions: sessions 
        };
        
        members.push(newMember);
        localStorage.setItem('gymMembers', JSON.stringify(members));
        
        // Auto-reset inputs
        memberNameInput.value = '';
        memberPhoneInput.value = '';
        memberFeeInput.value = '';
        joinDateInput.value = '';
        trainerNameInput.value = '';
        paymentStatusInput.value = 'Paid';
        trainingTypeInput.value = 'General';
        planDurationInput.value = '1';
        togglePTFields();
        
        renderTable();
    });
}

// 10. Initial Framework Build Boot Execution
renderTable();