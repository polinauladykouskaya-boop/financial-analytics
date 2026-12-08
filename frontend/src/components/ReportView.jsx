import { useState } from 'react';
import { createReport } from '../api/financialAnalytics';
import './ReportView.css';

const money = (value) =>
  new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'BYN',
  }).format(Number(value) || 0);

const dateValue = (value) => {
  if (!value) return '';
  return new Date(`${value}T12:00:00`).toLocaleDateString('ru-RU');
};

function escapeCsv(value) {
  const text = String(value ?? '');
  return `"${text.replaceAll('"', '""')}"`;
}

function downloadCsv(report) {
  const rows = [
    ['Финансовый отчёт'],
    ['Период', report.periodStart, report.periodEnd],
    ['Доходы', report.totalIncome],
    ['Расходы', report.totalExpense],
    ['Баланс', report.balance],
    [],
    ['Дата', 'Тип', 'Категория', 'Описание', 'Способ оплаты', 'Сумма'],
    ...(report.transactions || []).map((item) => [
      item.date,
      item.type === 'INCOME' ? 'Доход' : 'Расход',
      item.category,
      item.description,
      item.paymentMethod,
      item.amount,
    ]),
    [],
    ['Категория расходов', 'Сумма', 'Доля, %'],
    ...(report.categories || []).map((item) => [
      item.category,
      item.amount,
      item.percentage,
    ]),
  ];

  const csv = '\uFEFF' + rows
    .map((row) => row.map(escapeCsv).join(';'))
    .join('\r\n');

  const blob = new Blob([csv], {
    type: 'text/csv;charset=utf-8;',
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = `finsight-report-${report.periodStart}-${report.periodEnd}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}

export default function ReportView() {
  const today = new Date();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);

  const [startDate, setStartDate] = useState(
    firstDay.toISOString().slice(0, 10),
  );
  const [endDate, setEndDate] = useState(
    today.toISOString().slice(0, 10),
  );

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleGenerate(event) {
    event.preventDefault();
    setError('');
    setReport(null);

    if (!startDate || !endDate || startDate > endDate) {
      setError('Проверьте начальную и конечную даты.');
      return;
    }

    setLoading(true);

    try {
      const result = await createReport(startDate, endDate);
      setReport(result);
    } catch (err) {
      setError(
        err.response?.data?.error ||
        'Не удалось сформировать отчёт. Попробуйте ещё раз.',
      );
    } finally {
      setLoading(false);
    }
  }

  function handlePdf() {
    window.print();
  }

  return (
    <section className="analytics-page report-page">
      <div className="analytics-heading report-no-print">
        <div>
          <span className="analytics-eyebrow">АНАЛИЗ ФИНАНСОВ</span>
          <h1>Отчёт</h1>
          <p>Сформируйте отчёт за выбранный период.</p>
        </div>
      </div>

      <form className="report-filter analytics-card report-no-print" onSubmit={handleGenerate}>
        <label>
          Начальная дата
          <input
            type="date"
            value={startDate}
            max={endDate || undefined}
            onChange={(event) => setStartDate(event.target.value)}
            required
          />
        </label>

        <label>
          Конечная дата
          <input
            type="date"
            value={endDate}
            min={startDate || undefined}
            max={today.toISOString().slice(0, 10)}
            onChange={(event) => setEndDate(event.target.value)}
            required
          />
        </label>

        <button className="analytics-button" type="submit" disabled={loading}>
          {loading ? 'Формируем…' : 'Сформировать отчёт'}
        </button>
      </form>

      {error && <p className="analytics-error report-no-print">{error}</p>}

      {report && (
        <div className="report-document" id="financial-report">
          <div className="report-document-header">
            <div>
              <span className="analytics-eyebrow">FINSIGHT</span>
              <h2>Финансовый отчёт</h2>
              <p>
                Период: {dateValue(report.periodStart)} — {dateValue(report.periodEnd)}
              </p>
            </div>

            <div className="report-actions report-no-print">
              <button
                className="analytics-button"
                type="button"
                onClick={() => downloadCsv(report)}
              >
                Скачать CSV
              </button>
              <button
                className="analytics-button report-button-secondary"
                type="button"
                onClick={handlePdf}
              >
                Сохранить PDF
              </button>
            </div>
          </div>

          <div className="analytics-cards report-summary">
            <article className="analytics-card">
              <span>Доходы</span>
              <strong className="analytics-positive">{money(report.totalIncome)}</strong>
            </article>
            <article className="analytics-card">
              <span>Расходы</span>
              <strong className="analytics-negative">{money(report.totalExpense)}</strong>
            </article>
            <article className="analytics-card">
              <span>Итоговый баланс</span>
              <strong className={Number(report.balance) >= 0 ? 'analytics-positive' : 'analytics-negative'}>
                {money(report.balance)}
              </strong>
            </article>
          </div>

          <article className="analytics-card report-section">
            <h3>Расходы по категориям</h3>

            {(report.categories || []).length === 0 ? (
              <p className="analytics-muted">За выбранный период расходов нет.</p>
            ) : (
              <div className="analytics-table-wrap">
                <table className="analytics-table">
                  <thead>
                    <tr>
                      <th>Категория</th>
                      <th>Сумма</th>
                      <th>Доля расходов</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.categories.map((item) => (
                      <tr key={item.category}>
                        <td>{item.category}</td>
                        <td>{money(item.amount)}</td>
                        <td>{item.percentage}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </article>

          <article className="analytics-card report-section">
            <h3>Операции за период</h3>

            {(report.transactions || []).length === 0 ? (
              <p className="analytics-muted">Операций за выбранный период нет.</p>
            ) : (
              <div className="analytics-table-wrap">
                <table className="analytics-table">
                  <thead>
                    <tr>
                      <th>Дата</th>
                      <th>Тип</th>
                      <th>Категория</th>
                      <th>Описание</th>
                      <th>Сумма</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.transactions.map((item) => (
                      <tr key={item.id}>
                        <td>{dateValue(item.date)}</td>
                        <td>{item.type === 'INCOME' ? 'Доход' : 'Расход'}</td>
                        <td>{item.category}</td>
                        <td>{item.description || '—'}</td>
                        <td className={item.type === 'INCOME' ? 'analytics-positive' : 'analytics-negative'}>
                          {money(item.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </article>

          <p className="report-footer">
            Сформировано в FinSight · BYN
          </p>
        </div>
      )}
    </section>
  );
}