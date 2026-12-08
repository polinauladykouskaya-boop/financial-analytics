
import { useEffect, useState } from 'react';
import { getForecast, getForecastHistory } from '../api/financialAnalytics';
import './ForecastView.css';

const money = (value) =>
  new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'BYN',
  }).format(Number(value) || 0);

const date = (value) =>
  value
    ? new Date(`${value}T12:00:00`).toLocaleDateString('ru-RU', {
        month: 'long',
        year: 'numeric',
      })
    : '';

export default function ForecastView() {
  const [forecast, setForecast] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadForecast(isActive = () => true) {
    setLoading(true);
    setError('');

    try {
      const [forecastData, historyData] = await Promise.all([
        getForecast(),
        getForecastHistory(),
      ]);

      if (!isActive()) return;

      setForecast(forecastData);
      setHistory(Array.isArray(historyData) ? historyData : []);
    } catch (err) {
      if (!isActive()) return;

      setError(
        err.response?.data?.error ||
          'Не удалось загрузить прогноз. Проверьте подключение к серверу.',
      );
    } finally {
      if (isActive()) {
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    let cancelled = false;

    Promise.resolve().then(() => {
      if (!cancelled) {
        loadForecast(() => !cancelled);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleRefresh = () => {
    loadForecast();
  };

  if (loading) {
    return (
      <section className="analytics-panel">
        Рассчитываем прогноз…
      </section>
    );
  }

  if (error) {
    return (
      <section className="analytics-panel">
        <p className="analytics-error">{error}</p>

        <button
          className="analytics-button"
          onClick={handleRefresh}
          type="button"
        >
          Повторить
        </button>
      </section>
    );
  }

  if (!forecast) {
    return null;
  }

  const balance = Number(forecast.predictedBalance) || 0;
  const sourceMonths = Array.isArray(forecast.sourceMonths)
    ? forecast.sourceMonths
    : [];

  return (
    <section className="analytics-page">
      <div className="analytics-heading">
        <div>
          <span className="analytics-eyebrow">
            ФИНАНСОВОЕ ПЛАНИРОВАНИЕ
          </span>

          <h1>Прогноз</h1>

          <p>
            Ожидаемые доходы и расходы на{' '}
            {date(forecast.periodStart)}.
          </p>
        </div>

        <button
          className="analytics-button"
          onClick={handleRefresh}
          type="button"
        >
          Обновить прогноз
        </button>
      </div>

      <div className="analytics-info">
        Прогноз рассчитан как среднее арифметическое за три последних
        завершённых месяца:{' '}
        {date(sourceMonths[0]?.start)} —{' '}
        {date(sourceMonths[2]?.end)}.
      </div>

      <div className="analytics-cards">
        <article className="analytics-card">
          <span>Ожидаемые доходы</span>

          <strong className="analytics-positive">
            {money(forecast.averageIncome)}
          </strong>
        </article>

        <article className="analytics-card">
          <span>Ожидаемые расходы</span>

          <strong className="analytics-negative">
            {money(forecast.averageExpense)}
          </strong>
        </article>

        <article className="analytics-card">
          <span>Прогнозируемый баланс</span>

          <strong
            className={
              balance >= 0
                ? 'analytics-positive'
                : 'analytics-negative'
            }
          >
            {money(balance)}
          </strong>
        </article>
      </div>

      <article className="analytics-card analytics-detail">
        <h2>Исходные данные</h2>

        <p className="analytics-muted">
          Для расчёта использованы следующие месячные показатели:
        </p>

        <div className="analytics-table-wrap">
          <table className="analytics-table">
            <thead>
              <tr>
                <th>Месяц</th>
                <th>Доходы</th>
                <th>Расходы</th>
                <th>Разница</th>
              </tr>
            </thead>

            <tbody>
              {sourceMonths.map((month) => (
                <tr key={month.start}>
                  <td>{date(month.start)}</td>

                  <td className="analytics-positive">
                    {money(month.income)}
                  </td>

                  <td className="analytics-negative">
                    {money(month.expense)}
                  </td>

                  <td>
                    {money(
                      Number(month.income) - Number(month.expense),
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>

      <article className="analytics-card analytics-detail">
        <h2>История прогнозов</h2>

        {history.length === 0 ? (
          <p className="analytics-muted">
            Сохранённых прогнозов пока нет.
          </p>
        ) : (
          <div className="analytics-table-wrap">
            <table className="analytics-table">
              <thead>
                <tr>
                  <th>Дата создания</th>
                  <th>Период прогноза</th>
                  <th>Доходы</th>
                  <th>Расходы</th>
                  <th>Баланс</th>
                </tr>
              </thead>

              <tbody>
                {history.map((item) => (
                  <tr key={item.id}>
                    <td>
                      {new Date(item.createdAt).toLocaleDateString(
                        'ru-RU',
                      )}
                    </td>

                    <td>{date(item.periodStart)}</td>

                    <td>{money(item.averageIncome)}</td>

                    <td>{money(item.averageExpense)}</td>

                    <td>{money(item.predictedBalance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </article>
    </section>
  );
}
