import React from 'react';

function ErrorPage({ statusCode }: { statusCode?: number }) {
  return (
    <div style={{ fontFamily: 'Inter, sans-serif', padding: 48, textAlign: 'center', color: '#142c4b' }}>
      <h1>{statusCode ? `Error ${statusCode}` : 'Application Error'}</h1>
      <p>Nexora Global OS — Please refresh or return to the homepage.</p>
    </div>
  );
}

ErrorPage.getInitialProps = ({ res, err }: { res?: { statusCode?: number }; err?: { statusCode?: number } }) => {
  const statusCode = res ? res.statusCode : err ? err.statusCode : 404;
  return { statusCode };
};

export default ErrorPage;
