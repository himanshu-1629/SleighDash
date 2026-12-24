export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.status(200).json({
    ok: true,
    status: 'alive',
    service: 'SleighDash',
    timestamp: new Date().toISOString(),
  });
}
