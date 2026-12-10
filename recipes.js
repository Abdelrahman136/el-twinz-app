/*
 * وصفات المنتجات — مفتاح كل وصفة = ID حقل الكمية في HTML بدون _quantity
 * مثال: id="crispy_ranch_single_quantity"  ->  crispy_ranch_single
 *
 * الوحدات:
 *   chicken, beef, bread  = قطعة
 *   mozzarella, potato    = جرام
 *
 * ⚠️ المقادير دي تجريبية (من الملف القديم) — عدّلها بالمقادير الفعلية.
 */
const recipes = {

    ranshy_single: {
        name: "عرض الكريسبي رانش (سنجل)",
        ingredients: { chicken: 2, mozzarella: 30, potato: 100, bread: 1 }
    },

    original_beef_stuffed_cheese: {
        name: "عرض أوريجينال بيف محشي جبنة (سنجل)",
        ingredients: { beef: 1, mozzarella: 40, potato: 100, bread: 1 }
    },

    original_chicken_crispy: {
        name: "عرض أوريجينال كريسبي (سنجل)",
        ingredients: { chicken: 2, mozzarella: 20, potato: 100, bread: 1 }
    },

    test_chicken_double: {
        name: "تيستي تشيكن (دبل)",
        ingredients: { chicken: 4, mozzarella: 40, potato: 150, bread: 1 }
    },

    super_cranchy_double: {
        name: "سوبر كرانشي (دبل)",
        ingredients: { chicken: 4, mozzarella: 30, potato: 150, bread: 1 }
    },

    crispy_ranch_double: {
        name: "كريسبي رانش (دبل)",
        ingredients: { chicken: 4, mozzarella: 50, potato: 150, bread: 1 }
    },

    crispy_ranch_single: {
        name: "كريسبي رانش (سنجل)",
        ingredients: { chicken: 2, mozzarella: 25, potato: 100, bread: 1 }
    },

    crispy_ranch_sandwich_double: {
        name: "بيفي رانش سماش برجر (دبل)",
        ingredients: { beef: 2, mozzarella: 30, potato: 150, bread: 1 }
    },

    meal_two_slices: {
        name: "وجبة قطعتين",
        ingredients: { chicken: 2, potato: 200 }
    }

};
