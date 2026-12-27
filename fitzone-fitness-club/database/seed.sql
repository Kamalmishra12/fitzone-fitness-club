-- FITZONE FITNESS CLUB — Reference Seed SQL (non-credential catalog data)
-- Roles, Membership Plans, Trainers, and Workout Programs.
-- User accounts are seeded dynamically via DataSeeder using env vars
-- SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD and SEED_MEMBER_EMAIL / SEED_MEMBER_PASSWORD
-- so no passwords are ever hardcoded in SQL or source control.

USE fitzone_db;

INSERT IGNORE INTO roles (name) VALUES ('ROLE_USER'), ('ROLE_ADMIN');

INSERT IGNORE INTO membership_plans
    (name, tier_code, tagline, monthly_price, quarterly_price, yearly_price, features_text, highlighted, active, display_order)
VALUES
    ('Basic Plan', 'BASIC', 'Essential access to elite strength and cardio equipment.', 1999.00, 5399.00, 18999.00,
     'Gym access\nGeneral workout guidance\nLocker facility\nMonthly membership flexibility', FALSE, TRUE, 1),
    ('Premium Plan', 'PREMIUM', 'Structured training, nutrition coaching, and high-energy group classes.', 3499.00, 9499.00, 32999.00,
     'Full gym access\nPersonal workout plan\nDiet guidance\nGroup fitness classes\nBody composition tracking', TRUE, TRUE, 2),
    ('Elite Plan', 'ELITE', 'Dedicated 1-on-1 coaching, custom nutrition, and priority concierge.', 5999.00, 16499.00, 57999.00,
     'All Premium benefits\nPersonal trainer\nCustomized diet plan\nPriority support\nWeekly transformation reviews', FALSE, TRUE, 3);

INSERT IGNORE INTO trainers
    (name, specialization, experience_years, certifications, bio, email, phone, image_url, available, featured)
VALUES
    ('Arjun Mehta', 'Strength & Conditioning', 9, 'CSCS (NSCA), ACE-CPT, Olympic Weightlifting Lv. 1',
     'Former national-level powerlifter specializing in progressive strength blocks, barbell mechanics, and athletic durability.',
     'arjun.mehta@fitzoneclub.in', '+91 98201 44101', '/images/trainer_arjun.jpg', TRUE, TRUE),
    ('Priya Nair', 'Weight Loss & HIIT', 7, 'NASM-CPT, Precision Nutrition Lv. 1, CrossFit L1',
     'High-energy transformation specialist helping busy professionals drop body fat sustainably through metabolic conditioning and habit coaching.',
     'priya.nair@fitzoneclub.in', '+91 98201 44102', '/images/trainer_priya.jpg', TRUE, TRUE),
    ('Vikram Rathore', 'Bodybuilding & Nutrition', 11, 'ISSA Master Trainer, Sports Nutrition Specialist',
     'Hypertrophy and physique architect known for biomechanics-driven programming, contest prep protocols, and macro-aligned Indian meal planning.',
     'vikram.rathore@fitzoneclub.in', '+91 98201 44103', '/images/trainer_vikram.jpg', TRUE, TRUE),
    ('Ananya Deshmukh', 'Yoga & Mobility', 6, 'RYT-500 Yoga Alliance, FRC Mobility Specialist',
     'Blends traditional Ashtanga flow with modern joint-mobility science to improve posture, recovery speed, core control, and breathwork.',
     'ananya.deshmukh@fitzoneclub.in', '+91 98201 44104', '/images/trainer_ananya.jpg', TRUE, TRUE);

INSERT IGNORE INTO workout_programs
    (title, slug, category, description, duration, difficulty_level, schedule_summary, calories_burn, image_url, featured, active)
VALUES
    ('Weight Loss', 'weight-loss', 'Fat Loss',
     'High-output metabolic circuits combining battle ropes, sled pushes, kettlebell complexes, and structured zone-2 cardio to incinerate calories while preserving lean muscle.',
     '45–60 mins / session', 'ALL_LEVELS', 'Mon, Wed, Fri • 6:30 AM & 7:00 PM', '550–750 kcal', '/images/program_weight_loss.jpg', TRUE, TRUE),
    ('Muscle Building', 'muscle-building', 'Hypertrophy',
     'Periodized hypertrophy splits engineered for progressive overload, mechanical tension, and optimal recovery across every major muscle group.',
     '60–75 mins / session', 'INTERMEDIATE', 'Mon–Sat • Flexible Floor Blocks', '400–550 kcal', '/images/program_muscle.jpg', TRUE, TRUE),
    ('Strength Training', 'strength-training', 'Strength',
     'Master the squat, bench press, deadlift, and overhead press under calibrated barbells with technique coaching and tracked percentage-based progressions.',
     '60–75 mins / session', 'ADVANCED', 'Tue, Thu, Sat • 7:00 AM & 6:00 PM', '380–500 kcal', '/images/program_strength.jpg', TRUE, TRUE),
    ('Cardio Training', 'cardio-training', 'Endurance',
     'Interval sprints on curved manual treadmills, rowing ergometers, and assault bikes designed to elevate VO2 max and cardiovascular stamina.',
     '35–45 mins / session', 'BEGINNER', 'Daily • 7:30 AM & 6:30 PM', '450–650 kcal', '/images/program_cardio.jpg', FALSE, TRUE),
    ('CrossFit', 'crossfit', 'Functional',
     'Community-driven functional conditioning blending gymnastics rings, kettlebells, barbell cycling, and daily benchmark WODs scaled to your fitness level.',
     '60 mins / session', 'INTERMEDIATE', 'Mon–Sat • 6:00 AM, 8:00 AM & 7:30 PM', '600–850 kcal', '/images/program_crossfit.jpg', TRUE, TRUE),
    ('Yoga & Flexibility', 'yoga-flexibility', 'Mobility',
     'Restore joint range of motion, decompress the spine, and cultivate mental clarity inside our tranquil dark-mode studio with guided breathwork and Vinyasa flows.',
     '50 mins / session', 'ALL_LEVELS', 'Tue, Thu, Sun • 7:00 AM & 5:30 PM', '180–280 kcal', '/images/program_yoga.jpg', FALSE, TRUE),
    ('Personal Training', 'personal-training', '1-on-1 Coaching',
     'Fully bespoke programming, form correction, injury-aware progressions, and weekly accountability check-ins with a dedicated FITZONE master coach.',
     '60 mins / 1-on-1', 'ALL_LEVELS', 'By Appointment • 5:30 AM – 10:00 PM', 'Tailored', '/images/program_personal_training.jpg', FALSE, TRUE);
