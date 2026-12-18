const express = require('express');
const PDFDocument = require('pdfkit');
const Workout = require('../models/Workout');
const Meal = require('../models/Meal');
const Progress = require('../models/Progress');

const { parseDay } = require('../utils/dates');

const router = express.Router();
const fmt = (d) => new Date(d).toISOString().slice(0, 10);

async function dataset(type, user, from, to) {
  const q = { user: user._id };
  if (from || to) {
    q.date = {};
    if (from) q.date.$gte = parseDay(from);
    if (to) q.date.$lte = parseDay(to, true);
  }
  if (type === 'workouts') {
    const docs = await Workout.find(q).sort({ date: -1 });
    return {
      title: 'Workout report',
      headers: ['Date', 'Title', 'Category', 'Duration (min)', 'Exercises', 'Done'],
      rows: docs.map((w) => [
        fmt(w.date),
        w.title,
        w.category,
        w.duration,
        w.exercises.map((e) => `${e.name} ${e.sets}x${e.reps}${e.weight ? '@' + e.weight + 'kg' : ''}`).join('; '),
        w.completed ? 'yes' : 'no'
      ])
    };
  }
  if (type === 'nutrition') {
    const docs = await Meal.find(q).sort({ date: -1 });
    const rows = [];
    docs.forEach((m) =>
      m.items.forEach((i) => rows.push([fmt(m.date), m.mealType, i.name, i.quantity, i.calories, i.protein, i.carbs, i.fat]))
    );
    return {
      title: 'Nutrition report',
      headers: ['Date', 'Meal', 'Food', 'Quantity', 'Calories', 'Protein g', 'Carbs g', 'Fat g'],
      rows
    };
  }
  const docs = await Progress.find(q).sort({ date: -1 });
  return {
    title: 'Progress report',
    headers: ['Date', 'Weight kg', 'Body fat %', 'Chest', 'Waist', 'Hips', 'Arms', 'Thighs', 'Metrics'],
    rows: docs.map((p) => [
      fmt(p.date),
      p.weight ?? '',
      p.bodyFat ?? '',
      p.measurements?.chest ?? '',
      p.measurements?.waist ?? '',
      p.measurements?.hips ?? '',
      p.measurements?.arms ?? '',
      p.measurements?.thighs ?? '',
      (p.metrics || []).map((m) => `${m.name}: ${m.value}${m.unit}`).join('; ')
    ])
  };
}

router.get('/:type/:format', async (req, res) => {
  try {
    const { type, format } = req.params;
    if (!['workouts', 'nutrition', 'progress'].includes(type) || !['csv', 'pdf'].includes(format))
      return res.status(400).json({ message: 'Unsupported export.' });

    const data = await dataset(type, req.user, req.query.from, req.query.to);
    const filename = `pulse-${type}-${fmt(new Date())}.${format}`;

    if (format === 'csv') {
      const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const csv = [data.headers, ...data.rows].map((r) => r.map(esc).join(',')).join('\n');
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      return res.send('\uFEFF' + csv);
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    const doc = new PDFDocument({ margin: 40, size: 'A4', layout: 'landscape' });
    doc.pipe(res);

    doc.rect(0, 0, doc.page.width, 70).fill('#241f3a');
    doc.fillColor('#ff6b81').fontSize(22).text('Pulse', 40, 24, { continued: true });
    doc.fillColor('#ffffff').fontSize(14).text(`   ${data.title}`, { baseline: 'alphabetic' });
    doc.fillColor('#6b6784').fontSize(10).text(`${req.user.name} (@${req.user.username})  |  Generated ${fmt(new Date())}`, 40, 85);

    const usable = doc.page.width - 80;
    const colW = usable / data.headers.length;
    let y = 110;
    const drawRow = (cells, header) => {
      const h = header ? 22 : 20;
      if (y + h > doc.page.height - 50) {
        doc.addPage();
        y = 40;
      }
      if (header) doc.rect(40, y - 3, usable, h).fill('#ff6b81');
      doc.fillColor(header ? '#ffffff' : '#2b2840').fontSize(header ? 9 : 8);
      cells.forEach((c, i) =>
        doc.text(String(c ?? ''), 44 + i * colW, y + 2, { width: colW - 8, height: 14, ellipsis: true, lineBreak: false })
      );
      if (!header) doc.moveTo(40, y + h - 3).lineTo(40 + usable, y + h - 3).strokeColor('#e8e5f2').lineWidth(0.5).stroke();
      y += h;
    };
    drawRow(data.headers, true);
    if (!data.rows.length) doc.fillColor('#6b6784').text('No records in this range.', 44, y + 8);
    data.rows.forEach((r) => drawRow(r, false));
    doc.end();
  } catch (e) {
    if (!res.headersSent) res.status(500).json({ message: e.message });
  }
});

module.exports = router;
