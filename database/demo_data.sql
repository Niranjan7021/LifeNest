-- OPTIONAL DEMO DATA - run AFTER schema.sql. Safe to skip.
-- Creates a demo user:  demo@lifenest.com  /  Demo@1234
-- Dates are relative to today, so the dashboard alerts always have something to show.
USE lifenest_db;

INSERT INTO users (full_name, email, password_hash)
VALUES ('Demo User', 'demo@lifenest.com', 'pbkdf2:sha256:600000$iYtEJhDo0DHxwUVR$fb57d39ee9215631be2e32a144c4868f921a938f036c9f39d92d04aee6ecef5f');
SET @u = LAST_INSERT_ID();

INSERT INTO tasks (user_id, title, description, due_date, priority, is_completed) VALUES
 (@u, 'Pay electricity bill', 'Online payment before the late fee', CURDATE(), 'High', 0),
 (@u, 'Submit DBMS assignment', 'Upload ER diagram and schema.sql', DATE_ADD(CURDATE(), INTERVAL 2 DAY), 'High', 0),
 (@u, 'Call plumber', 'Kitchen tap is leaking', DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'Medium', 0),
 (@u, 'Water the plants', NULL, DATE_ADD(CURDATE(), INTERVAL 1 DAY), 'Low', 1),
 (@u, 'Plan weekend grocery trip', NULL, DATE_ADD(CURDATE(), INTERVAL 4 DAY), 'Low', 0);

INSERT INTO notes (user_id, title, content) VALUES
 (@u, 'Wi-Fi and router', 'Restarting the router fixes most slowdowns. ISP support number is on the router sticker.'),
 (@u, 'Meal ideas', 'Veg pulao, dal tadka, paneer wrap, lemon rice, idli with sambar.');

INSERT INTO reminders (user_id, title, description, remind_at, is_completed) VALUES
 (@u, 'Take out the recycling', NULL, DATE_ADD(NOW(), INTERVAL 3 HOUR), 0),
 (@u, 'Family call', 'Sunday evening catch-up', DATE_ADD(NOW(), INTERVAL 2 DAY), 0),
 (@u, 'Renew internet plan', 'Plan expires this week', DATE_SUB(NOW(), INTERVAL 5 HOUR), 0);

INSERT INTO inventory (user_id, name, category, quantity, unit, expiry_date, min_stock) VALUES
 (@u, 'Milk', 'Dairy', 1, 'litre', DATE_ADD(CURDATE(), INTERVAL 2 DAY), 2),
 (@u, 'Basmati rice', 'Grains', 6, 'kg', DATE_ADD(CURDATE(), INTERVAL 300 DAY), 2),
 (@u, 'Eggs', 'Dairy', 4, 'pcs', DATE_ADD(CURDATE(), INTERVAL 5 DAY), 6),
 (@u, 'Yogurt', 'Dairy', 2, 'cups', DATE_SUB(CURDATE(), INTERVAL 1 DAY), 1),
 (@u, 'Dish soap', 'Cleaning', 3, 'bottles', NULL, 1),
 (@u, 'Toothpaste', 'Personal care', 0, 'tubes', NULL, 1);

INSERT INTO shopping_list (user_id, item_name, quantity, unit, is_purchased) VALUES
 (@u, 'Milk', 2, 'litre', 0), (@u, 'Eggs', 12, 'pcs', 0), (@u, 'Toothpaste', 2, 'tubes', 0), (@u, 'Bread', 1, 'loaf', 1);

INSERT INTO appliances (user_id, name, brand, purchase_date, warranty_expiry, location) VALUES
 (@u, 'Air Conditioner', 'Voltas', DATE_SUB(CURDATE(), INTERVAL 700 DAY), DATE_ADD(CURDATE(), INTERVAL 30 DAY), 'Bedroom'),
 (@u, 'Refrigerator', 'Samsung', DATE_SUB(CURDATE(), INTERVAL 900 DAY), DATE_ADD(CURDATE(), INTERVAL 400 DAY), 'Kitchen'),
 (@u, 'Water Purifier', 'Kent', DATE_SUB(CURDATE(), INTERVAL 500 DAY), DATE_SUB(CURDATE(), INTERVAL 10 DAY), 'Kitchen');
SET @ac = (SELECT id FROM appliances WHERE user_id=@u AND name='Air Conditioner');
SET @ro = (SELECT id FROM appliances WHERE user_id=@u AND name='Water Purifier');
SET @fr = (SELECT id FROM appliances WHERE user_id=@u AND name='Refrigerator');

INSERT INTO maintenance (user_id, appliance_id, service_date, next_service_date, description, cost) VALUES
 (@u, @ac, DATE_SUB(CURDATE(), INTERVAL 150 DAY), DATE_ADD(CURDATE(), INTERVAL 12 DAY), 'Filter cleaning and gas check', 1200),
 (@u, @ro, DATE_SUB(CURDATE(), INTERVAL 200 DAY), DATE_SUB(CURDATE(), INTERVAL 5 DAY), 'Filter replacement', 850),
 (@u, @fr, DATE_SUB(CURDATE(), INTERVAL 60 DAY), DATE_ADD(CURDATE(), INTERVAL 300 DAY), 'Door seal replaced', 400);

INSERT INTO activity_logs (user_id, action, entity, details) VALUES
 (@u, 'joined', 'account', 'Welcome to LifeNest'), (@u, 'added', 'task', 'Pay electricity bill');
