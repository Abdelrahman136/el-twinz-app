document.addEventListener("DOMContentLoaded", function () {

    // ========================================
    // 1. عناصر الصفحة
    // ========================================

    const grandTotalElement = document.getElementById("grand_total");
    const totalQuantityElement = document.getElementById("total_quantity");
    const products = document.querySelectorAll(".product");

    // الوصفات جاية من recipes.js
    const hasRecipes = typeof recipes !== "undefined";
    if (!hasRecipes) {
        console.warn("recipes.js مش متحمّل — حساب الاستهلاك متوقف.");
    }

    const INPUT_SELECTOR =
        ".quantity-input, .price-input, .stock-input, .expense-amount";


    // ========================================
    // 2. أدوات مساعدة
    // ========================================

    // للفلوس: دايمًا رقمين عشريين
    function formatMoney(value) {
        return Number(value).toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    // للكميات: من غير أصفار زيادة (24 بدل 24.00)
    function formatQty(value) {
        return Number(value).toLocaleString("en-US", {
            maximumFractionDigits: 2
        });
    }

    function getInputValue(input) {
        if (!input || input.value.trim() === "") return 0;
        const value = Number(input.value);
        return Number.isFinite(value) && value >= 0 ? value : 0;
    }


    // ========================================
    // 3. إجمالي كل منتج
    // ========================================

    function calculateProductTotal(product) {
        const quantityInput = product.querySelector(".quantity-input");
        const priceInput = product.querySelector(".price-input");

        if (!quantityInput || !priceInput) {
            return { total: 0, quantity: 0 };
        }

        const quantity = getInputValue(quantityInput);
        const price = getInputValue(priceInput);
        const itemTotal = quantity * price;

        const totalElement = product.querySelector("[data-item-total]");
        if (totalElement) {
            totalElement.textContent = formatMoney(itemTotal) + " ج.م";
        }

        return { total: itemTotal, quantity: quantity };
    }


    // ========================================
    // 4. إجمالي الفاتورة
    // ========================================

    function calculateTotal() {
        let grandTotal = 0;
        let totalQuantity = 0;

        products.forEach(function (product) {
            const result = calculateProductTotal(product);
            grandTotal += result.total;
            totalQuantity += result.quantity;
        });

        if (grandTotalElement) {
            grandTotalElement.textContent = formatMoney(grandTotal);
        }

        if (totalQuantityElement) {
            totalQuantityElement.textContent = formatQty(totalQuantity);
        }

        return grandTotal;
    }


    // ========================================
    // 5. استهلاك الخامات من الوصفات
    // ========================================

    function calculateIngredientConsumption() {
        const consumption = {};
        if (!hasRecipes) return consumption;

        products.forEach(function (product) {
            const quantityInput = product.querySelector(".quantity-input");
            if (!quantityInput) return;

            // crispy_ranch_single_quantity -> crispy_ranch_single
            const productId = quantityInput.id.replace(/_quantity$/, "");
            const recipe = recipes[productId];

            if (!recipe) {
                console.warn("مفيش وصفة للمنتج:", productId);
                return;
            }

            const sold = getInputValue(quantityInput);

            Object.entries(recipe.ingredients).forEach(function ([ingredient, amount]) {
                const perUnit = Number(amount);
                if (!Number.isFinite(perUnit) || perUnit < 0) return;

                consumption[ingredient] =
                    (consumption[ingredient] || 0) + perUnit * sold;
            });
        });

        return consumption;
    }


    // ========================================
    // 6. تحديث قائمة المخزون
    // ========================================

    function calculateInventory() {
        const consumption = calculateIngredientConsumption();

        document
            .querySelectorAll("#inventory_list [data-ingredient]")
            .forEach(function (item) {

                const used = consumption[item.dataset.ingredient] || 0;

                const usedElement = item.querySelector(".used-quantity");
                if (usedElement) {
                    usedElement.textContent = formatQty(used);
                }

                // المتبقي النظري = رصيد البداية - الاستهلاك
                // (بيظهر بس لو رصيد البداية اتكتب)
                const stockInput = item.querySelector(".stock-input");
                const remainingElement = item.querySelector(".remaining-stock");

                if (stockInput && remainingElement) {
                    const hasOpening = stockInput.value.trim() !== "";

                    if (!hasOpening) {
                        remainingElement.textContent = "—";
                        remainingElement.classList.remove("shortage");
                    } else {
                        const remaining = getInputValue(stockInput) - used;
                        remainingElement.textContent = formatQty(remaining);
                        // سالب = الاستهلاك أكبر من الرصيد المسجل
                        remainingElement.classList.toggle("shortage", remaining < 0);
                    }
                }
            });
    }



    // ========================================
    // 7. المصروفات والمسحوبات
    // ========================================

    const EXPENSE_CATEGORIES = {
        delivery: "🛵 الديليفري",
        food:     "🍽️ أكل",
        loan:     "🤝 سلفة / استلاف",
        purchase: "🛒 مشتريات خامات",
        other:    "📝 أخرى"
    };

    const expenseList = document.getElementById("expense_list");
    const expenseEmpty = document.getElementById("expense_empty");
    const expenseBreakdown = document.getElementById("expense_breakdown");

    function addExpenseRow(category) {
        if (!expenseList) return;

        const row = document.createElement("div");
        row.className = "expense-row";

        const select = document.createElement("select");
        select.className = "expense-category";
        select.setAttribute("aria-label", "نوع المصروف");

        Object.entries(EXPENSE_CATEGORIES).forEach(function ([key, label]) {
            const option = document.createElement("option");
            option.value = key;
            option.textContent = label;
            if (key === category) option.selected = true;
            select.appendChild(option);
        });

        const note = document.createElement("input");
        note.type = "text";
        note.className = "expense-note";
        note.placeholder = category === "loan"
            ? "اسم اللي استلف"
            : "ملاحظة (اختياري)";
        note.setAttribute("aria-label", "ملاحظة");

        const amount = document.createElement("input");
        amount.type = "number";
        amount.min = "0";
        amount.step = "1";
        amount.className = "expense-amount";
        amount.placeholder = "المبلغ";
        amount.setAttribute("aria-label", "المبلغ");

        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "expense-remove";
        remove.dataset.removeExpense = "";
        remove.setAttribute("aria-label", "حذف المصروف");
        remove.textContent = "✕";

        row.append(select, note, amount, remove);
        expenseList.appendChild(row);

        amount.focus();
        calculateAll();
    }

    function calculateExpenses() {
        const totals = {};
        let totalExpenses = 0;

        document.querySelectorAll(".expense-row").forEach(function (row) {
            const category = row.querySelector(".expense-category").value;
            const amount = getInputValue(row.querySelector(".expense-amount"));

            totals[category] = (totals[category] || 0) + amount;
            totalExpenses += amount;
        });

        if (expenseEmpty) {
            expenseEmpty.hidden = expenseList.children.length > 0;
        }

        // ملخص كل نوع
        if (expenseBreakdown) {
            expenseBreakdown.innerHTML = "";

            Object.entries(totals).forEach(function ([key, value]) {
                if (value <= 0) return;

                const item = document.createElement("span");
                item.className = "breakdown-item";
                item.append(EXPENSE_CATEGORIES[key] + ": ");

                const b = document.createElement("b");
                b.textContent = formatMoney(value);
                item.appendChild(b);

                expenseBreakdown.appendChild(item);
            });
        }

        return totalExpenses;
    }

    function calculateNet(salesTotal) {
        const totalExpenses = calculateExpenses();
        const remaining = salesTotal - totalExpenses;

        const set = function (id, value) {
            const el = document.getElementById(id);
            if (el) el.textContent = formatMoney(value);
        };

        set("net_sales", salesTotal);
        set("total_expenses", totalExpenses);
        set("net_remaining", remaining);

        const remainingEl = document.getElementById("net_remaining");
        if (remainingEl) {
            // لو المصروفات أكتر من المبيعات يبقى فيه عجز
            remainingEl.parentElement.classList.toggle("negative", remaining < 0);
        }
    }

    document.addEventListener("click", function (event) {

        const addBtn = event.target.closest("[data-add-expense]");
        if (addBtn) {
            addExpenseRow(addBtn.dataset.addExpense);
            return;
        }

        const removeBtn = event.target.closest("[data-remove-expense]");
        if (removeBtn) {
            removeBtn.closest(".expense-row").remove();
            calculateAll();
        }
    });

    // تغيير نوع المصروف
    document.addEventListener("change", function (event) {
        if (event.target.matches(".expense-category")) {
            calculateAll();
        }
    });

    // ========================================
    // 8. تحديث كل الحسابات
    // ========================================

    function calculateAll() {
        const salesTotal = calculateTotal();
        calculateInventory();
        calculateNet(salesTotal);
    }


    // ========================================
    // 9. أزرار + و −
    // ========================================

    function changeValue(inputId, action) {
        const input = document.getElementById(inputId);
        if (!input) return;
        if (action !== "increase" && action !== "decrease") return;

        const current = getInputValue(input);
        const step = Number(input.step) > 0 ? Number(input.step) : 1;

        const next = action === "increase"
            ? current + step
            : Math.max(0, current - step);

        const precision = (String(step).split(".")[1] || "").length;
        input.value = Number(next.toFixed(precision));

        calculateAll();
    }

    document.addEventListener("click", function (event) {
        const button = event.target.closest("button[data-action][data-target]");
        if (!button) return;
        changeValue(button.dataset.target, button.dataset.action);
    });


    // ========================================
    // 10. الكتابة اليدوية + منع القيم الغلط
    // ========================================

    document.addEventListener("input", function (event) {
        if (event.target.matches(INPUT_SELECTOR)) {
            calculateAll();
        }
    });

    document.addEventListener("change", function (event) {
        const input = event.target;
        if (!input.matches(INPUT_SELECTOR)) return;

        const raw = input.value.trim();

        // المخزون والمصروفات يفضلوا فاضيين لو المستخدم مسحهم
        const isOptional = input.matches(".stock-input, .expense-amount");
        if (raw === "" && isOptional) {
            calculateAll();
            return;
        }

        if (raw === "" || !Number.isFinite(Number(raw)) || Number(raw) < 0) {
            input.value = "0";
        }

        calculateAll();
    });


    // ========================================
    // 11. أول تشغيل
    // ========================================

    calculateAll();
});
