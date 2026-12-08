(function () {
    "use strict";

    var exercise = {
        type: "exercise",
        title: "Exercise Prescription",
        sections: [
            { id: "about", title: "About You", fields: [
                { key: "name", label: "Name", kind: "patient-name", required: true },
                { key: "age", label: "Age", kind: "age", required: true },
                { key: "sex", label: "Sex", kind: "sex", required: true },
                { key: "hwb", label: "Height / Weight / BMI" },
                { key: "vitals", label: "Resting heart rate / Blood pressure" },
                { key: "activity", label: "Current activity level", kind: "radio", required: true, options: [
                    "Mostly sitting", "Light (walks sometimes)", "Active (exercise 1 to 2 days/week)", "Very active"
                ] },
                { key: "meds", label: "Current medicines", kind: "area" }
            ] },
            { id: "safety", title: "Safety Check", fields: [
                { kind: "note", text: "To be completed with your doctor. Have you ever had or do you now have:" },
                { key: "safety", label: "Safety questions", kind: "yesno", required: true, rows: [
                    "Chest pain, pressure or tightness with activity", "Fainting or severe dizziness",
                    "Heart disease, stroke, or a heart condition", "Uncontrolled high blood pressure or diabetes",
                    "Bone, joint or back problems that limit movement", "Pregnancy or recent surgery",
                    "Any other reason your doctor said to avoid exercise"
                ] },
                { kind: "note", text: "If you answered YES to any item: your doctor must clear you before you start.", when: function (v) { return Object.values(v.safety || {}).includes("Yes"); } },
                { key: "cleared", label: "Doctor clearance", kind: "check", options: ["Cleared"], when: function (v) { return Object.values(v.safety || {}).includes("Yes"); } },
                { key: "cleardate", label: "Cleared on", kind: "date", when: function (v) { return Object.values(v.safety || {}).includes("Yes"); } }
            ] },
            { id: "goals", title: "My Goals (check up to 3)", fields: [
                { key: "goals", label: "Select up to three goals", kind: "check", max: 3, options: [
                    "Feel happier and less anxious", "Sleep better", "More energy", "Lose weight or prevent weight gain",
                    "Lower blood pressure, blood sugar or cholesterol", "Stronger muscles and bones", "Better focus and thinking", "Other"
                ] },
                { key: "goalother", label: "Other goal", when: function (v) { return (v.goals || []).includes("Other"); } }
            ] },
            { id: "plan", title: "My Weekly Exercise Plan", fields: [
                { key: "plan", label: "Weekly plan", kind: "grid", head: ["Type", "What it is", "How much"], inputs: [{ label: "My choice" }], rows: [
                    ["Aerobic (cardio)", "Brisk walking, cycling, swimming, dancing, jogging", "Goal: 150 minutes per week (for example 30 minutes, 5 days)"],
                    ["Strength", "Body weight, resistance bands, weights, push-ups, squats", "2 days per week, 8 to 10 exercises, 1 to 2 sets of 8 to 12 repeats"],
                    ["Stretching and balance", "Stretching, yoga, tai chi", "2 to 3 days per week, 5 to 10 minutes"],
                    ["Move more all day", "Stand up, take stairs, short walks", "Get up and move for 2 to 3 minutes every hour of sitting"]
                ] }
            ] },
            { id: "slow", title: "Start Low, Go Slow", fields: [
                { kind: "note", text: "Do not do it all at once. Build up step by step." },
                { kind: "grid", head: ["Weeks", "What to do"], rows: [
                    ["Weeks 1 to 2", "10 minutes of walking, 3 days per week"],
                    ["Weeks 3 to 4", "15 to 20 minutes, 3 to 4 days per week"],
                    ["Weeks 5 to 8", "20 to 30 minutes, 4 to 5 days per week. Add 2 strength days."],
                    ["Week 9 and after", "Aim for 150 minutes per week. Mix cardio, strength and stretching."]
                ] },
                { key: "startmin", label: "My starting point: minutes", kind: "number" },
                { key: "startact", label: "My starting point: activity" },
                { key: "startdays", label: "My starting point: days per week", kind: "number" }
            ] },
            { id: "talk", title: "How Hard Should I Work? (The Talk Test)", fields: [
                { kind: "grid", head: ["Level", "How it feels", "Talk test"], rows: [
                    ["Easy", "Light effort", "You can sing"],
                    ["Moderate (aim for this)", "Slightly breathless, warm", "You can talk but not sing"],
                    ["Hard", "Very breathless", "You can say only a few words"]
                ] },
                { kind: "note", text: "My target: Moderate. Warm up for 5 minutes first and cool down for 5 minutes after." }
            ] },
            { id: "schedule", title: "My Weekly Schedule", fields: [
                { key: "schedule", label: "Weekly schedule", kind: "grid", head: ["Day"], inputs: [
                    { label: "Activity" }, { label: "Time of day" }, { label: "Minutes", type: "number" }, { label: "Done (✔)", type: "check" }
                ], rows: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(function (day) { return [day]; }) }
            ] },
            { id: "rules", title: "Safety Rules", fields: [
                { kind: "note", text: "STOP and rest if you feel: chest pain or pressure, severe shortness of breath, dizziness or fainting, a racing or irregular heartbeat, or sharp pain in a joint or muscle. If symptoms do not go away quickly, get medical help right away.\n\nDrink water before, during and after exercise.\nWear comfortable shoes and clothes.\nAvoid exercising in extreme heat, or right after a heavy meal.\nRest at least 1 day per week.\nMild muscle soreness is normal. Sharp pain is not." }
            ] },
            { id: "special", title: "Special Instructions From My Doctor", fields: [
                { key: "special", label: "Check those that apply", kind: "check", options: [
                    "Lithium: Drink plenty of fluids, avoid heavy sweating in the heat, and do not exercise to the point of dehydration.",
                    "Antipsychotics or blood pressure medicines: Stand up slowly. Dizziness after exercise can occur.",
                    "Medicines that cause drowsiness: Exercise when you feel most alert and be careful with swimming and cycling.",
                    "Diabetes medicines: Check your blood sugar and carry a snack in case of low sugar.",
                    "Weight gain from medicines: Combine exercise with the Nutrition Prescription.", "Other"
                ] },
                { key: "specialother", label: "Other instructions", when: function (v) { return (v.special || []).includes("Other"); } }
            ] },
            { id: "tips", title: "Tips for Low Energy or Low Motivation Days", fields: [
                { key: "tips", label: "Check the tips I will use", kind: "check", options: [
                    "Just put on your shoes and walk for 5 minutes. You may continue if you feel like it.",
                    "Exercise with a friend, family member or group.", "Pick something you enjoy: music, dancing, a park, a pet.",
                    "Set a reminder on your phone at the same time each day.",
                    "Plan for obstacles (rain, tiredness) and have a Plan B (indoor walking, stretching at home).",
                    "Reward yourself with something other than food."
                ] }
            ] },
            { id: "smart", title: "My SMART Goal This Week", fields: [
                { key: "sg1", label: "This week, I will (what activity)" },
                { key: "sg2", label: "For how many minutes", kind: "number" },
                { key: "sg3", label: "On how many days", kind: "number" },
                { key: "sg4", label: "At (when and where)" },
                { key: "conf", label: "Confidence I can do it (1 to 10)", kind: "radio", options: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"] },
                { kind: "note", text: "If below 7, make the goal smaller." }
            ] },
            { id: "tracker", title: "Mood and Energy Tracker", fields: [
                { kind: "note", text: "Rate from 0 (worst) to 10 (best) before and after you exercise." },
                { key: "tracker", label: "Mood and energy entries", kind: "grid", head: [], inputs: [
                    { label: "Date", type: "date" }, { label: "Activity and minutes" }, { label: "Mood before", type: "number", min: 0, max: 10 },
                    { label: "Mood after", type: "number", min: 0, max: 10 }, { label: "Energy after", type: "number", min: 0, max: 10 }, { label: "Notes" }
                ], rows: [[], [], [], [], [], []] }
            ] },
            { id: "follow", title: "Follow-Up", fields: [
                { key: "next", label: "Next visit", kind: "date" },
                { key: "contact", label: "Contact the clinic if you have", kind: "check", options: [
                    "New pain or injury", "Unusual tiredness or breathlessness", "Trouble keeping up with the plan",
                    "Worsening mood or thoughts of self-harm"
                ] },
                { kind: "note", text: "In an emergency, go to the nearest hospital or call your local emergency number." },
                { key: "docsig", label: "Doctor's signature (type name)" },
                { key: "patsig", label: "Patient's signature (type name)" }
            ] }
        ]
    };

    var nutrition = {
        type: "nutrition",
        title: "Nutrition Prescription",
        sections: [
            { id: "about", title: "About You", fields: [
                { key: "name", label: "Name", kind: "patient-name", required: true },
                { key: "age", label: "Age", kind: "age", required: true },
                { key: "sex", label: "Sex", kind: "sex", required: true },
                { key: "hwb", label: "Height / Weight / BMI" },
                { key: "allergy", label: "Food allergies or intolerances" },
                { key: "conditions", label: "Medical conditions", kind: "check", options: ["Diabetes", "High blood pressure", "High cholesterol", "Kidney disease", "Other"] },
                { key: "condother", label: "Other condition", when: function (v) { return (v.conditions || []).includes("Other"); } },
                { key: "meds", label: "Current medicines", kind: "area" }
            ] },
            { id: "goals", title: "My Main Goals (check up to 3)", fields: [
                { key: "goals", label: "Select up to three goals", kind: "check", max: 3, options: [
                    "Improve mood and energy", "Sleep better", "Lose weight / prevent weight gain from medicines",
                    "Lower blood sugar", "Lower blood pressure or cholesterol", "Eat more regularly (stop skipping meals)",
                    "Cut down on sugar, alcohol or caffeine", "Other"
                ] },
                { key: "goalother", label: "Other goal", when: function (v) { return (v.goals || []).includes("Other"); } }
            ] },
            { id: "plate", title: "My Plate (every main meal)", fields: [
                { kind: "note", text: "Use this guide on every main meal." },
                { kind: "grid", head: ["Fill this much of your plate", "With"], rows: [
                    ["½ plate", "Vegetables and fruits (any color, fresh, frozen or canned)"],
                    ["¼ plate", "Whole grains or starchy foods (brown rice, oats, whole wheat bread, sweet potato, corn)"],
                    ["¼ plate", "Protein (fish, eggs, chicken, tofu, beans, lentils, nuts)"],
                    ["Add", "A small amount of healthy fat (olive oil, avocado, nuts)"],
                    ["Drink", "Water first. Tea or coffee is fine in moderation."]
                ] }
            ] },
            { id: "targets", title: "My Daily Targets", fields: [
                { key: "targets", label: "Daily targets", kind: "grid", head: ["Food group", "Goal per day", "Examples of 1 serving"], inputs: [
                    { label: "Goal set (✔)", type: "check" }
                ], rows: [
                    ["Vegetables", "3 or more servings", "1 fist-size or 1 cup raw leafy greens"],
                    ["Fruit", "2 servings", "1 medium fruit"],
                    ["Whole grains", "3 servings", "½ cup cooked rice or oats, 1 slice bread"],
                    ["Protein", "2 to 3 palm-size portions", "1 palm of fish, chicken, tofu or 1 cup beans"],
                    ["Fish (especially oily fish)", "2 times per week", "Sardines, mackerel, salmon, tuna"],
                    ["Nuts and seeds", "1 small handful", "About 30 g"],
                    ["Water", "6 to 8 glasses", "1 glass = 250 mL"]
                ] }
            ] },
            { id: "more", title: "Eat More Of (Mood and Brain Friendly)", fields: [
                { key: "more", label: "Check those I will eat more of", kind: "check", options: [
                    "Colorful vegetables and fruits", "Beans, lentils, chickpeas", "Oily fish, eggs", "Whole grains and oats",
                    "Nuts, seeds, olive oil", "Yogurt, fermented foods (kimchi, tempeh, kefir)", "Leafy greens"
                ] }
            ] },
            { id: "less", title: "Eat Less Of", fields: [
                { key: "less", label: "Check those I will eat less of", kind: "check", options: [
                    "Sugary drinks (soda, sweetened coffee and tea, juice)", "Sweets, pastries, cookies",
                    "Fast food and deep-fried foods", "Processed meats (hotdogs, bacon, luncheon meat)",
                    "Instant noodles and packaged snacks", "Alcohol (best: none)", "Caffeine (none after 2 PM)"
                ] },
                { key: "alc", label: "Alcohol: limit to how many drinks per week", kind: "number", when: function (v) { return (v.less || []).includes("Alcohol (best: none)"); } },
                { key: "caf", label: "Caffeine: no more than how many cups per day", kind: "number", when: function (v) { return (v.less || []).includes("Caffeine (none after 2 PM)"); } }
            ] },
            { id: "swaps", title: "Easy Swaps I Will Try", fields: [
                { kind: "grid", head: ["Instead of", "I will choose"], rows: [
                    ["White rice", "Brown rice or half white, half brown"],
                    ["Soda or juice", "Water, sparkling water, unsweetened tea"],
                    ["Chips or biscuits", "Fruit, nuts, yogurt"],
                    ["Fried chicken", "Grilled or steamed chicken or fish"]
                ] },
                { key: "swapa", label: "My own swap: instead of" },
                { key: "swapb", label: "My own swap: I will choose" }
            ] },
            { id: "eating", title: "My Eating Schedule", fields: [
                { key: "eating", label: "Check those that apply", kind: "check", options: [
                    "Breakfast within 1 to 2 hours of waking", "Eat slowly and without screens when possible"
                ] },
                { key: "lunch", label: "Lunch around (time)" },
                { key: "dinner", label: "Dinner around (time, at least 2 to 3 hours before bed)" },
                { key: "snack", label: "Healthy snack (if needed)" }
            ] },
            { id: "special", title: "Special Instructions From My Doctor", fields: [
                { key: "special", label: "Check those that apply", kind: "check", options: [
                    "Weight-gaining medicines: Choose high-fiber, high-protein foods. Avoid sugary drinks and late-night eating.",
                    "Lithium: Keep salt and fluid intake steady. Drink enough water. Do not suddenly change your salt intake or go on crash diets.",
                    "MAOI medicines: Avoid aged cheese, cured meats, soy sauce, fermented foods and tap beer. Ask your doctor for the full list.",
                    "Warfarin: Keep leafy green intake consistent from week to week.",
                    "Grapefruit: Avoid, unless my doctor or pharmacist says it is safe.", "Other"
                ] },
                { key: "specialother", label: "Other instructions", when: function (v) { return (v.special || []).includes("Other"); } }
            ] },
            { id: "smart", title: "My SMART Goal This Week", fields: [
                { key: "sg1", label: "This week, I will (what)" },
                { key: "sg2", label: "How many days per week", kind: "number" },
                { key: "sg3", label: "At (when and where)" },
                { key: "conf", label: "Confidence I can do it (1 to 10)", kind: "radio", options: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"] },
                { kind: "note", text: "If below 7, make the goal smaller." }
            ] },
            { id: "checkin", title: "Weekly Check-In", fields: [
                { key: "checkin", label: "Weekly check-in", kind: "grid", head: ["Day"], inputs: [
                    { label: "Veggies (✔)", type: "check" }, { label: "Fruit (✔)", type: "check" },
                    { label: "Water (✔)", type: "check" }, { label: "Skipped a meal? (✔)", type: "check" },
                    { label: "Mood (0 to 10)", type: "number", min: 0, max: 10 }
                ], rows: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(function (day) { return [day]; }) }
            ] },
            { id: "follow", title: "Follow-Up", fields: [
                { key: "next", label: "Next visit", kind: "date" },
                { key: "contact", label: "Contact the clinic if you have", kind: "check", options: [
                    "Severe loss of appetite", "Vomiting or diarrhea that does not stop", "Rapid weight change",
                    "Worsening mood or thoughts of self-harm"
                ] },
                { kind: "note", text: "In an emergency, go to the nearest hospital or call your local emergency number." },
                { key: "docsig", label: "Doctor's signature (type name)" },
                { key: "patsig", label: "Patient's signature (type name)" }
            ] }
        ]
    };

    function esc(value) {
        return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
        });
    }

    function attr(value) {
        return esc(value).replace(/`/g, "&#96;");
    }

    function valueAt(values, key) {
        return values[key] == null ? "" : values[key];
    }

    function inputHtml(field, value) {
        var type = field.kind === "date" ? "date" : field.kind === "number" || field.kind === "age" ? "number" : "text";
        var min = field.kind === "age" || field.kind === "number" ? ' min="0"' : "";
        var max = field.kind === "age" ? ' max="150"' : "";
        return '<label class="en-field"><span>' + esc(field.label) + (field.required ? ' <b class="en-required">*</b>' : "") +
            '</span><input type="' + type + '" data-key="' + attr(field.key) + '"' + min + max +
            (field.required ? " required" : "") + ' value="' + attr(value) + '"></label>';
    }

    function fieldHtml(field, values) {
        if (field.kind === "note") return '<div class="en-note">' + esc(field.text) + "</div>";
        if (field.kind === "patient-name") {
            return '<label class="en-field"><span>Name <b class="en-required">*</b></span><div class="en-typeahead">' +
                '<input type="text" data-key="name" autocomplete="off" required value="' + attr(valueAt(values, "name")) + '">' +
                '<div class="en-suggestions" role="listbox" hidden></div></div></label>';
        }
        if (field.kind === "age" || field.kind === "sex") {
            var type = field.kind === "age" ? "number" : "text";
            var minMax = field.kind === "age" ? ' min="0" max="150"' : "";
            return '<label class="en-field"><span>' + esc(field.label) + ' <b class="en-required">*</b></span><input type="' + type +
                '" data-key="' + field.kind + '"' + minMax + ' required value="' + attr(valueAt(values, field.kind)) + '"></label>';
        }
        if (field.kind === "area") {
            return '<label class="en-field en-field-wide"><span>' + esc(field.label) + '</span><textarea rows="3" data-key="' +
                attr(field.key) + '">' + esc(valueAt(values, field.key)) + "</textarea></label>";
        }
        if (field.kind === "radio" || field.kind === "check") {
            var selected = valueAt(values, field.key);
            var group = field.options.map(function (option) {
                var checked = field.kind === "radio" ? selected === option : Array.isArray(selected) && selected.includes(option);
                return '<label class="en-option"><input type="' + (field.kind === "radio" ? "radio" : "checkbox") +
                    '" data-key="' + attr(field.key) + '" data-option="' + attr(option) + '"' +
                    (field.max ? ' data-max="' + field.max + '"' : "") + (checked ? " checked" : "") +
                    '><span>' + esc(option) + "</span></label>";
            }).join("");
            return '<fieldset class="en-choice en-field-wide"><legend>' + esc(field.label) + "</legend><div class=\"en-options\">" + group + "</div></fieldset>";
        }
        if (field.kind === "yesno") {
            var answers = valueAt(values, field.key) || {};
            return '<div class="en-field-wide"><div class="en-table-wrap"><table class="en-table"><thead><tr><th>Question</th><th>Yes</th><th>No</th></tr></thead><tbody>' +
                field.rows.map(function (row, index) {
                    return "<tr><td>" + esc(row) + "</td>" + ["Yes", "No"].map(function (answer) {
                        return '<td class="en-center"><input type="radio" name="' + attr(field.key + "-" + index) + '" data-kind="yesno" data-key="' +
                            attr(field.key) + '" data-row="' + index + '" value="' + answer + '"' +
                            (answers[index] === answer ? " checked" : "") + ' aria-label="' + answer + ': ' + attr(row) + '"></td>';
                    }).join("") + "</tr>";
                }).join("") + "</tbody></table></div></div>";
        }
        if (field.kind === "grid") {
            var columns = (field.head || []).concat((field.inputs || []).map(function (input) { return input.label; }));
            var data = valueAt(values, field.key) || [];
            var body = field.rows.map(function (row, rowIndex) {
                var cells = row.map(function (text) { return "<td>" + esc(text) + "</td>"; }).join("");
                var editable = (field.inputs || []).map(function (input, columnIndex) {
                    var cellValue = data[rowIndex] && data[rowIndex][columnIndex];
                    if (input.type === "check") {
                        return '<td class="en-center"><input type="checkbox" data-kind="grid-check" data-key="' + attr(field.key) +
                            '" data-row="' + rowIndex + '" data-col="' + columnIndex + '"' + (cellValue ? " checked" : "") +
                            ' aria-label="' + attr(input.label + " " + (row[0] || "")) + '"></td>';
                    }
                    var type = input.type || (/^Date$/i.test(input.label) ? "date" : "text");
                    return '<td><input type="' + type + '" data-kind="grid-value" data-key="' + attr(field.key) +
                        '" data-row="' + rowIndex + '" data-col="' + columnIndex + '"' +
                        (input.min != null ? ' min="' + input.min + '"' : "") + (input.max != null ? ' max="' + input.max + '"' : "") +
                        ' aria-label="' + attr(input.label + " " + (row[0] || "")) + '" value="' + attr(cellValue) + '"></td>';
                }).join("");
                return "<tr>" + cells + editable + "</tr>";
            }).join("");
            return '<div class="en-field-wide"><div class="en-table-wrap"><table class="en-table"><thead><tr>' +
                columns.map(function (column) { return "<th>" + esc(column) + "</th>"; }).join("") +
                "</tr></thead><tbody>" + body + "</tbody></table></div></div>";
        }
        return inputHtml(field, valueAt(values, field.key));
    }

    function applyConditions(root, definition, values) {
        definition.sections.forEach(function (section) {
            section.fields.forEach(function (field) {
                if (!field.when) return;
                var element = root.querySelector('[data-condition="' + attr(section.id + "-" + field.key) + '"]');
                if (element) element.hidden = !field.when(values);
            });
        });
    }

    function renderForm(root, definition) {
        var psychData = window.PSYCH_DATA || {};
        var selectedPrescription = psychData[definition.type === "exercise" ? "selectedExercisePrescription" : "selectedNutritionPrescription"];
        var values = selectedPrescription ? JSON.parse(JSON.stringify(selectedPrescription.form_data || {})) : {};
        var patientRecordId = selectedPrescription ? selectedPrescription.patient_record_id : null;
        var selectedPatientName = selectedPrescription ? selectedPrescription.patient_name : null;
        var date = selectedPrescription
            ? String(selectedPrescription.prescription_date || "").slice(0, 10)
            : psychData.lifestylePrescriptionDate || new Date().toISOString().slice(0, 10);
        if (selectedPrescription) {
            values.name = selectedPrescription.patient_name;
            values.age = String(selectedPrescription.patient_age == null ? "" : selectedPrescription.patient_age);
            values.sex = selectedPrescription.patient_sex || "";
        }
        var lastSavedPayload = null;
        var changedExistingPrescription = false;
        var lastSavedDate = date;
        var suggestions = [];
        var requestSequence = 0;
        var searchTimer = null;
        var currentMatches = [];
        var activeIndex = -1;
        var assessmentRequestSequence = 0;
        var assessmentAutoValues = { hwb: null, vitals: null };
        var allergyAutoValue = null;
        var prescriber = psychData.prescriber || {};
        var prescriberStamp = definition.type === "exercise" ? "Ex" : "Nu";
        var toc = definition.sections.map(function (section, index) {
            return '<a href="#' + attr(definition.type + "-" + section.id) + '">' + (index + 1) + ". " + esc(section.title) + "</a>";
        }).join("");
        var content = definition.sections.map(function (section, index) {
            var fields = section.fields.map(function (field) {
                if (section.id === "about" && (field.key === "name" || field.key === "age")) return "";
                var condition = field.when ? ' data-condition="' + attr(section.id + "-" + field.key) + '"' : "";
                var fieldClass = field.kind === "note" || field.kind === "grid" || field.kind === "yesno" || field.kind === "check" || field.kind === "radio" || field.kind === "area" ? " en-wide" : "";
                return '<div class="en-field-wrap' + fieldClass + '"' + condition + ">" + fieldHtml(field, values) + "</div>";
            }).join("");
            var clinicianHeader = index === 0
                ? '<div class="rx-doctor-block en-rx-doctor-block"><div class="rx-stamp en-rx-stamp">' + prescriberStamp +
                    '</div><div class="rx-doctor-info"><div class="rx-doctor-name">' + esc(prescriber.name || "Prescribing clinician") +
                    '</div><div class="rx-doctor-role">Psychiatrist &middot; ' + esc(prescriber.clinic || "MB.EA Wellness Center") +
                    '</div>' + (prescriber.license_no ? '<div class="rx-doctor-lic">Lic #: ' + esc(prescriber.license_no) + '</div>' : "") +
                    '</div><button type="button" class="rx-reset-icon en-reset-button" aria-label="Reset ' + attr(definition.title) + ' form" title="Reset form"><i data-feather="rotate-ccw"></i></button></div>'
                : "";
            var patientRow = section.id === "about"
                ? '<div class="rx-patient-row en-patient-date-row"><div class="field-group"><label class="field-label" for="' + attr(definition.type) + '-patient-search">Patient Name</label><div class="en-typeahead">' +
                    '<input class="field-input" type="text" id="' + attr(definition.type) + '-patient-search" data-key="name" autocomplete="off" required placeholder="Search patient by name or ID..." value="' + attr(valueAt(values, "name")) + '">' +
                    '<div class="en-suggestions" role="listbox" hidden></div></div></div><div class="field-group"><label class="field-label" for="' + attr(definition.type) + '-age">Age</label>' +
                    '<input class="field-input" type="number" id="' + attr(definition.type) + '-age" data-key="age" min="0" max="150" required placeholder="Age" value="' + attr(valueAt(values, "age")) + '"></div>' +
                    '<div class="field-group"><label class="field-label" for="' + attr(definition.type) + '-date">Date</label><input class="field-input" type="date" id="' + attr(definition.type) + '-date" data-prescription-date value="' + attr(date) + '"></div></div>'
                : "";
            return '<section class="en-section" id="' + attr(definition.type + "-" + section.id) + '">' + clinicianHeader + patientRow + '<h2><span>' +
                (index + 1) + "</span>" + esc(section.title) + '</h2><div class="en-fields">' + fields + "</div></section>";
        }).join("");

        root.innerHTML = '<div class="en-prescription-layout"><main class="en-main">' +
            '<form class="en-sheet" aria-label="' + attr(definition.title) + ' form" novalidate>' + content +
            "</form></main><aside class=\"en-sidebar\"><nav class=\"en-toc\" aria-label=\"Prescription sections\"><strong>Contents</strong>" +
            toc + '</nav><section class="en-action-card" aria-label="Prescription actions"><strong>Actions</strong>' +
            '<div class="en-form-actions"><span class="en-save-status" aria-live="polite"></span><button type="button" class="en-action-button en-primary en-print-button"><i data-feather="printer"></i> Print preview</button><button type="button" class="en-action-button en-save-button"><i data-feather="bookmark"></i> Save</button></div></section></aside></div>';
        root.dataset.prescriptionId = selectedPrescription ? String(selectedPrescription.id) : "";

        var form = root.querySelector(".en-sheet");
        var status = root.querySelector(".en-save-status");
        var nameInput = form.querySelector('[data-key="name"]');
        var ageInput = form.querySelector('[data-key="age"]');
        var dateInput = form.querySelector("[data-prescription-date]");
        var suggestionsBox = form.querySelector(".en-suggestions");
        root.querySelector(".en-toc").addEventListener("click", function (event) {
            var link = event.target.closest("a[href^='#']");
            if (!link) return;
            event.preventDefault();
            var section = document.getElementById(link.getAttribute("href").slice(1));
            if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
            if (window.history && window.history.replaceState) {
                window.history.replaceState(null, "", "#" + definition.type);
            }
        });

        function setStatus(message, isError) {
            status.textContent = message;
            status.classList.toggle("is-error", !!isError);
        }

        function assessmentValue(value) {
            return value == null ? "" : String(value).trim();
        }

        function applyAssessmentVitals(assessment) {
            var biological = assessment && assessment.biological || {};
            var hwbParts = [];
            var vitalParts = [];
            var height = assessmentValue(biological.height);
            var weight = assessmentValue(biological.weight);
            var bmi = assessmentValue(biological.bmi);
            var heartRate = assessmentValue(biological.hr);
            var bloodPressure = assessmentValue(biological.bp);

            if (height) hwbParts.push("Height: " + height);
            if (weight) hwbParts.push("Weight: " + weight);
            if (bmi) hwbParts.push("BMI: " + bmi);
            if (heartRate) vitalParts.push("Resting heart rate: " + heartRate);
            if (bloodPressure) vitalParts.push("Blood pressure: " + bloodPressure);

            [
                { key: "hwb", value: hwbParts.join(" · ") },
                { key: "vitals", value: vitalParts.join(" · ") },
            ].forEach(function (item) {
                if (!item.value) return;
                var input = form.querySelector('[data-key="' + item.key + '"]');
                if (!input || input.value.trim()) return;
                input.value = item.value;
                values[item.key] = item.value;
                assessmentAutoValues[item.key] = item.value;
            });
        }

        function loadPatientAssessment(patientId) {
            var requestId = ++assessmentRequestSequence;
            var route = (window.PSYCH_ROUTES || {}).assessmentsShow || "/psychiatrist/patients/__ID__/assessment";
            apiFetch(route.replace("__ID__", encodeURIComponent(patientId)))
                .then(function (data) {
                    if (requestId !== assessmentRequestSequence || String(patientRecordId) !== String(patientId)) return;
                    applyAssessmentVitals(data.assessment || {});
                })
                .catch(function () {
                    // Assessment details are optional; leave the prescription fields available for manual entry.
                });

            if (definition.type === "nutrition") {
                var patientRoute = (window.PSYCH_ROUTES || {}).patientsShow || "/psychiatrist/patients";
                apiFetch(patientRoute + "/" + encodeURIComponent(patientId))
                    .then(function (data) {
                        if (requestId !== assessmentRequestSequence || String(patientRecordId) !== String(patientId)) return;
                        var allergy = assessmentValue(data.patient && data.patient.medical_history && data.patient.medical_history.food_allergies);
                        var input = form.querySelector('[data-key="allergy"]');
                        if (!input || input.value.trim()) return;
                        input.value = allergy;
                        values.allergy = allergy;
                        allergyAutoValue = allergy || null;
                    })
                    .catch(function () {
                        // Allergy details are optional; leave the field available for manual entry.
                    });
            }
        }

        function setPatient(patient) {
            if (!patient || selectedPrescription) return;
            if (String(patientRecordId) !== String(patient.id)) {
                ["hwb", "vitals"].forEach(function (key) {
                    var input = form.querySelector('[data-key="' + key + '"]');
                    if (assessmentAutoValues[key] !== null) {
                        values[key] = "";
                        if (input) input.value = "";
                    }
                    assessmentAutoValues[key] = null;
                });
                if (allergyAutoValue !== null) {
                    var allergyInput = form.querySelector('[data-key="allergy"]');
                    values.allergy = "";
                    if (allergyInput) allergyInput.value = "";
                }
                allergyAutoValue = null;
            }
            patientRecordId = patient.id;
            selectedPatientName = patient.name;
            values.name = patient.name || "";
            values.age = patient.age == null ? "" : String(patient.age);
            values.sex = patient.sex || "";
            nameInput.value = values.name;
            ageInput.value = values.age;
            form.querySelector('[data-key="sex"]').value = values.sex;
            suggestionsBox.hidden = true;
            loadPatientAssessment(patient.id);
        }

        if (selectedPrescription) {
            setStatus("Opened saved prescription #" + selectedPrescription.id + ". Saving changes creates a new record.", false);
        }

        function renderSuggestions(matches) {
            currentMatches = matches;
            activeIndex = -1;
            suggestionsBox.innerHTML = "";
            if (!matches.length) {
                suggestionsBox.hidden = true;
                return;
            }
            matches.forEach(function (patient, index) {
                var option = document.createElement("button");
                option.type = "button";
                option.className = "en-suggestion";
                option.setAttribute("role", "option");
                option.dataset.index = String(index);
                option.textContent = patient.name + (patient.patient_id ? " (" + patient.patient_id + ")" : "");
                option.addEventListener("click", function () {
                    setPatient(patient);
                    if (selectedPrescription) changedExistingPrescription = true;
                    setStatus("", false);
                });
                suggestionsBox.appendChild(option);
            });
            suggestionsBox.hidden = false;
        }

        function findLocalPatients(query) {
            var normalized = query.trim().toLowerCase();
            return suggestions.filter(function (patient) {
                return !normalized || (patient.name || "").toLowerCase().includes(normalized) ||
                    String(patient.patient_id || "").toLowerCase().includes(normalized);
            }).slice(0, 12);
        }

        function searchPatients(query) {
            var current = ++requestSequence;
            var routes = window.PSYCH_ROUTES || {};
            if (!query.trim()) {
                renderSuggestions(findLocalPatients(""));
                return;
            }
            var url = new URL(routes.patientsSearch || "/psychiatrist/patients/search", window.location.origin);
            url.searchParams.set("q", query);
            url.searchParams.set("limit", "12");
            fetch(url.toString(), { headers: { Accept: "application/json" } })
                .then(function (response) {
                    if (!response.ok) throw new Error("Patient search failed.");
                    return response.json();
                })
                .then(function (payload) {
                    if (current === requestSequence) {
                        renderSuggestions(payload.patients || []);
                        setStatus("", false);
                    }
                })
                .catch(function () {
                    if (current === requestSequence) {
                        renderSuggestions(findLocalPatients(query));
                        setStatus("Live patient search is unavailable; you can still enter patient details.", true);
                    }
                });
        }

        nameInput.addEventListener("focus", function () { searchPatients(nameInput.value); });
        nameInput.addEventListener("input", function () {
            values.name = nameInput.value;
            clearTimeout(searchTimer);
            searchTimer = setTimeout(function () { searchPatients(nameInput.value); }, 220);
        });
        nameInput.addEventListener("keydown", function (event) {
            if (event.key === "ArrowDown" && currentMatches.length) {
                event.preventDefault();
                activeIndex = (activeIndex + 1) % currentMatches.length;
            } else if (event.key === "ArrowUp" && currentMatches.length) {
                event.preventDefault();
                activeIndex = (activeIndex - 1 + currentMatches.length) % currentMatches.length;
            } else if (event.key === "Enter" && activeIndex >= 0 && currentMatches[activeIndex]) {
                event.preventDefault();
                suggestionsBox.querySelector('[data-index="' + activeIndex + '"]').click();
            } else if (event.key === "Escape") {
                suggestionsBox.hidden = true;
            }
            suggestionsBox.querySelectorAll(".en-suggestion").forEach(function (option, index) {
                option.classList.toggle("active", index === activeIndex);
            });
        });
        dateInput.addEventListener("change", function () {
            date = dateInput.value || psychData.lifestylePrescriptionDate || new Date().toISOString().slice(0, 10);
            if (selectedPrescription) changedExistingPrescription = true;
            setStatus("", false);
        });
        document.addEventListener("click", function (event) {
            if (!root.contains(event.target) || !event.target.closest(".en-typeahead")) suggestionsBox.hidden = true;
        });

        form.addEventListener("input", function (event) {
            var input = event.target;
            var key = input.dataset.key;
            if (selectedPrescription) changedExistingPrescription = true;
            if (!key || input.dataset.kind === "yesno" || input.dataset.kind === "grid-value" || input.dataset.kind === "grid-check") return;
            if (input.type === "radio") {
                values[key] = input.value;
            } else if (input.type === "checkbox") {
                var selection = values[key] = values[key] || [];
                var existing = selection.indexOf(input.dataset.option);
                if (input.checked && existing === -1) {
                    var limit = Number(input.dataset.max || 0);
                    if (limit && selection.length >= limit) {
                        input.checked = false;
                        setStatus("Choose no more than " + limit + " goals.", true);
                        return;
                    }
                    selection.push(input.dataset.option);
                } else if (!input.checked && existing !== -1) {
                    selection.splice(existing, 1);
                }
            } else {
                values[key] = input.value;
                if (key === "name" && patientRecordId && input.value !== selectedPatientName) patientRecordId = null;
            }
            applyConditions(root, definition, values);
            setStatus("", false);
        });

        form.addEventListener("change", function (event) {
            var input = event.target;
            var key = input.dataset.key;
            if (selectedPrescription) changedExistingPrescription = true;
            if (input.dataset.kind === "yesno") {
                values[key] = values[key] || {};
                values[key][input.dataset.row] = input.value;
            } else if (input.dataset.kind === "grid-value" || input.dataset.kind === "grid-check") {
                values[key] = values[key] || [];
                var row = Number(input.dataset.row);
                var column = Number(input.dataset.col);
                values[key][row] = values[key][row] || [];
                values[key][row][column] = input.dataset.kind === "grid-check" ? input.checked : input.value;
            }
            applyConditions(root, definition, values);
            setStatus("", false);
        });

        function validateForm() {
            var firstInvalid = null;
            definition.sections.forEach(function (section) {
                section.fields.forEach(function (field) {
                    if (!field.required || (field.when && !field.when(values))) return;
                    var empty = false;
                    if (field.kind === "yesno") {
                        var answers = values[field.key] || {};
                        empty = field.rows.some(function (row, index) { return !answers[index]; });
                    } else {
                        empty = !String(values[field.key] || "").trim();
                    }
                    if (empty && !firstInvalid) firstInvalid = form.querySelector('[data-key="' + field.key + '"]') || form;
                });
            });
            if (firstInvalid) {
                setStatus("Complete the required fields before saving or printing.", true);
                firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
                if (firstInvalid.focus) firstInvalid.focus();
                return false;
            }
            return true;
        }

        function printValue(value) {
            if (value == null || value === "") return "—";
            if (Array.isArray(value)) return value.length ? value.join(", ") : "—";
            if (typeof value === "object") return "—";
            return String(value);
        }

        function printChoice(checked, label) {
            return '<span class="choice"><span class="box">' +
                (checked ? "&#9745;" : "&#9744;") + "</span>" + esc(label) + "</span>";
        }

        function printField(field) {
            if (field.when && !field.when(values)) return "";
            if (field.kind === "note") {
                return '<div class="print-note">' + esc(field.text) + "</div>";
            }
            if (field.kind === "yesno") {
                var answers = valueAt(values, field.key) || {};
                return '<div class="print-wide"><table><thead><tr><th>Question</th><th class="center">Yes</th><th class="center">No</th></tr></thead><tbody>' +
                    field.rows.map(function (row, index) {
                        return "<tr><td>" + esc(row) + "</td><td class=\"center\">" +
                            (answers[index] === "Yes" ? "&#9745;" : "&#9744;") + "</td><td class=\"center\">" +
                            (answers[index] === "No" ? "&#9745;" : "&#9744;") + "</td></tr>";
                    }).join("") + "</tbody></table></div>";
            }
            if (field.kind === "grid") {
                var headers = (field.head || []).concat((field.inputs || []).map(function (input) { return input.label; }));
                var rows = field.rows || [];
                var tableValues = valueAt(values, field.key) || [];
                return '<div class="print-wide"><table><thead><tr>' + headers.map(function (heading) {
                    return "<th>" + esc(heading) + "</th>";
                }).join("") + "</tr></thead><tbody>" + rows.map(function (row, rowIndex) {
                    var staticCells = row.map(function (cell) { return "<td>" + esc(cell) + "</td>"; }).join("");
                    var editableCells = (field.inputs || []).map(function (input, columnIndex) {
                        var cell = tableValues[rowIndex] && tableValues[rowIndex][columnIndex];
                        if (input.type === "check") return '<td class="center">' + (cell ? "&#9745;" : "&#9744;") + "</td>";
                        return "<td>" + esc(printValue(cell)) + "</td>";
                    }).join("");
                    return "<tr>" + staticCells + editableCells + "</tr>";
                }).join("") + "</tbody></table></div>";
            }
            if (field.kind === "check" || field.kind === "radio") {
                var selected = valueAt(values, field.key);
                var options = field.options || [];
                var choices = options.map(function (option) {
                    var checked = field.kind === "radio" ? selected === option : Array.isArray(selected) && selected.includes(option);
                    return printChoice(checked, option);
                }).join("");
                return '<div class="print-choices">' + choices + "</div>";
            }

            var value = field.key === "name" ? values.name : valueAt(values, field.key);
            return '<div class="print-field"><strong>' + esc(field.label) + "</strong><div>" +
                esc(printValue(value)) + "</div></div>";
        }

        function buildPrintDocument() {
            var prescriber = (window.PSYCH_DATA || {}).prescriber || {};
            var logo = (window.PSYCH_DATA || {}).clinicLogo;
            var sections = definition.sections.map(function (section, index) {
                var fields = section.fields.filter(function (field) {
                    return section.id !== "about" || (field.key !== "name" && field.key !== "age");
                }).map(printField).filter(Boolean).join("");
                return '<div style="padding-top:20px;break-inside:avoid-page"><section class="print-section" style="margin-top:0;padding-top:12px"><h2><span>' + (index + 1) + "</span>" +
                    esc(section.title) + "</h2><div class=\"print-fields\">" + fields + "</div></section></div>";
            }).join("");
            return '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>' + esc(definition.title) +
                '</title><style>@page{size:letter portrait;margin:.55in}*{box-sizing:border-box}body{margin:0;color:#172033;font:10pt/1.45 Arial,Helvetica,sans-serif}.print-header{display:flex;align-items:center;gap:14px;padding-bottom:14px;border-bottom:2px solid #1e293b}.print-logo{width:54px;height:54px;object-fit:contain}.print-clinic{flex:1;text-align:center}.print-clinic h1{margin:0;font-size:17pt;letter-spacing:.02em;text-transform:uppercase}.print-clinic p{margin:3px 0 0;color:#52657e;font-size:9pt}.print-title{margin:18px 0 4px;font-size:16pt}.print-meta{margin:0 0 15px;color:#52657e;font-size:9pt}.print-section{margin:13px 0 0;padding:12px 14px;border:1px solid #dce5ef;border-radius:8px;break-inside:avoid-page}.print-section h2{display:flex;align-items:center;gap:8px;margin:0 0 10px;padding-bottom:8px;border-bottom:1px solid #e8edf3;font-size:11pt;break-after:avoid}.print-section h2 span{display:inline-grid;width:22px;height:22px;place-items:center;border-radius:50%;background:#eff5ff;color:#1d4ed8;font-size:9pt}.print-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px 12px}.print-field{min-width:0;break-inside:avoid}.print-field strong{display:block;margin-bottom:3px;color:#52657e;font-size:8pt;text-transform:uppercase;letter-spacing:.04em}.print-field>div{min-height:20px;padding:4px 7px;border:1px solid #dce5ef;border-radius:5px;white-space:pre-wrap;overflow-wrap:anywhere}.print-field:has(textarea){} .print-wide{grid-column:1/-1;min-width:0;break-inside:avoid}.print-wide table{width:100%;border-collapse:collapse;font-size:8.5pt}.print-wide th,.print-wide td{padding:5px 6px;border:1px solid #dce5ef;text-align:left;vertical-align:top;overflow-wrap:anywhere}.print-wide th{background:#f3f6fa;color:#334155;font-size:8pt}.center{text-align:center!important}.print-note{grid-column:1/-1;padding:8px 10px;border-left:3px solid #2563eb;border-radius:0 5px 5px 0;background:#f1f6ff;white-space:pre-line;break-inside:avoid}.print-choices{display:flex;grid-column:1/-1;flex-wrap:wrap;gap:5px}.choice{display:inline-flex;align-items:flex-start;gap:4px;padding:4px 6px;border:1px solid #e3eaf2;border-radius:5px;font-size:8.5pt;break-inside:avoid}.box{flex:0 0 12px;font-size:11pt;line-height:1}.print-answer{grid-column:1/-1}.print-footer{margin-top:20px;padding-top:8px;border-top:1px solid #cbd5e1;color:#52657e;font-size:8pt}.print-signatures{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:24px}.print-signatures div{padding-top:5px;border-top:1px solid #334155;text-align:center;font-size:8pt}@media print{body{print-color-adjust:exact;-webkit-print-color-adjust:exact}.print-section{box-shadow:none}}@media(max-width:600px){.print-fields{grid-template-columns:1fr}}</style></head><body>' +
                '<div style="display:flex;align-items:center;gap:12px;padding-bottom:8px"><div style="flex:0 0 64px">' +
                (logo ? '<img src="' + attr(logo) + '" alt="MB.EA logo" style="width:64px;height:64px;object-fit:contain;border-radius:8px">' : "") +
                '</div><div style="flex:1;text-align:center"><div style="font-size:19px;font-weight:900;text-transform:uppercase">' +
                esc(prescriber.name || "—") + '</div><div style="font-size:13px;font-weight:700;margin-top:2px">Psychiatrist/Psychotherapist</div>' +
                '<div style="font-size:11.5px;line-height:1.5">Diplomate of the Specialty Board of Philippine Psychiatry<br>Diplomate, Philippine Psychiatric Association<br>' +
                esc(prescriber.clinic_email || prescriber.email || "") + '</div></div><div style="flex:0 0 90px;font-size:10px;font-weight:700;color:#16a34a;text-align:center">' +
                esc(prescriber.clinic || "MB.EA Wellness Center") + '<br><span style="font-weight:400">Mental Health<br>Mental Health &amp; Wellness Clinic</span></div></div>' +
                '<div style="font-size:12.5px;font-style:italic;margin:10px 0 8px;text-align:center">0905-071-3671</div>' +
                '<div style="font-size:12px;text-align:center;margin-bottom:10px"><div style="font-size:12px;margin-bottom:2px">Hospital Affiliations:</div>' +
                '<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:0 40px"><span style="width:46%">Remedios Trinidad Romualdez Hospital</span><span style="width:46%">Divine Word Hospital</span>' +
                '<span style="width:46%">United Shalom Medical Center</span><span style="width:46%">Mother of Mercy Hospital</span>' +
                '<span style="width:100%;text-align:center">ACE Medical Center (Room 433)</span></div></div>' +
                '<div style="border-top:2px dashed #000;margin:8px 0"></div><h1 class=\"print-title\">' + esc(definition.title) + '</h1><p class="print-meta">Patient: ' +
                esc(values.name || "—") + " · Age: " + esc(printValue(values.age)) + " · Sex: " + esc(printValue(values.sex)) +
                " · Date: " + esc(date) + "</p>" + sections +
                '<div class="print-signatures"><div>Doctor\'s signature</div><div>Patient\'s signature</div></div><footer class="print-footer">This prescription is general guidance and does not replace individual medical advice.</footer></body></html>';
        }

        function openPrintPreview() {
            var title = "Print Preview — " + definition.title;
            if (typeof showPrintPreview !== "function") {
                setStatus("The print preview could not be opened.", true);
                return;
            }
            showPrintPreview(title, buildPrintDocument());
        }

        function savePrescription(shouldPrint) {
            if (!validateForm()) return;
            var payload = {
                type: definition.type,
                patient_record_id: patientRecordId,
                patient_name: values.name,
                patient_age: values.age || null,
                patient_sex: values.sex || null,
                prescription_date: date,
                data: values
            };
            var serializedPayload = JSON.stringify(payload);
            if (selectedPrescription && !changedExistingPrescription) {
                if (shouldPrint) openPrintPreview();
                else setStatus("This prescription is already saved.", false);
                return;
            }
            if (serializedPayload === lastSavedPayload) {
                date = lastSavedDate;
                if (shouldPrint) openPrintPreview();
                else setStatus("This version is already saved.", false);
                return;
            }

            var busyControls = Array.prototype.slice.call(root.querySelectorAll("input,textarea,button"));
            var isNewVersion = !!selectedPrescription;
            var activeActionButton = root.querySelector(shouldPrint ? ".en-print-button" : ".en-save-button");
            if (activeActionButton) {
                activeActionButton.classList.add("mbea-action-loading");
                activeActionButton.setAttribute("aria-busy", "true");
            }
            var priorDisabledStates = busyControls.map(function (control) {
                var wasDisabled = control.disabled;
                control.disabled = true;
                return wasDisabled;
            });
            setStatus("Saving prescription…", false);
            fetch((window.PSYCH_DATA || {}).lifestylePrescriptionStore, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                    "X-CSRF-TOKEN": document.querySelector('meta[name="csrf-token"]').content
                },
                body: JSON.stringify(payload)
            }).then(function (response) {
                return response.json().then(function (body) {
                    if (!response.ok) throw new Error(body.message || "The prescription could not be saved.");
                    return body;
                });
            }).then(function (payload) {
                date = payload.prescription_date;
                dateInput.value = date;
                lastSavedDate = date;
                lastSavedPayload = serializedPayload;
                selectedPrescription = null;
                changedExistingPrescription = false;
                root.dataset.prescriptionId = String(payload.prescription.id);
                if (shouldPrint) openPrintPreview();
                else setStatus(isNewVersion ? "Changes saved as a new prescription." : "Saved to patient records.", false);
            }).catch(function (error) {
                setStatus(error.message || "The prescription could not be saved.", true);
            }).finally(function () {
                busyControls.forEach(function (control, index) {
                    control.disabled = priorDisabledStates[index];
                });
                if (activeActionButton) {
                    activeActionButton.classList.remove("mbea-action-loading");
                    activeActionButton.removeAttribute("aria-busy");
                }
            });
        }

        root.querySelector(".en-save-button").addEventListener("click", function () { savePrescription(false); });
        root.querySelector(".en-print-button").addEventListener("click", function () { savePrescription(true); });
        root.querySelector(".en-reset-button").addEventListener("click", function () {
            if (window.requestPrescriptionFormReset) window.requestPrescriptionFormReset(definition.type);
        });

        suggestions = Array.isArray((window.PSYCH_DATA || {}).patientSuggestions)
            ? window.PSYCH_DATA.patientSuggestions.slice() : [];
        applyConditions(root, definition, values);
        return { setPatient: setPatient };
    }

    var prescriptionFormSetters = {
        exercise: renderForm(document.getElementById("exercise-prescription-app"), exercise),
        nutrition: renderForm(document.getElementById("nutrition-prescription-app"), nutrition)
    };
    window.setExerciseNutritionPrescriptionPatient = function (patient) {
        Object.keys(prescriptionFormSetters).forEach(function (type) {
            prescriptionFormSetters[type].setPatient(patient);
        });
    };
})();
