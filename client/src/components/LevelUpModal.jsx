import React from 'react';

export default function LevelUpModal({ level, isBonusChest, cards, usingFallback, onSelectUpgrade }) {
  return (
    <div className="modal-backdrop">
      <div className="cartoon-modal levelup-modal" role="dialog" aria-modal="true" aria-labelledby="levelup-title">
        <div className="modal-badge">
          {isBonusChest ? 'BOSS POWER-UP CHEST!' : `LEVEL ${level}!`}
        </div>
        <h2 id="levelup-title">
          {isBonusChest ? 'Bonus Upgrade Reward!' : 'Choose a Cartoon Upgrade'}
        </h2>
        {usingFallback && (
          <p className="fallback-note">
            Backend unreachable — using local fallback cards so your run continues smoothly.
          </p>
        )}

        <div className="upgrade-grid">
          {cards.map((card) => (
            <button
              key={card._id || card.name}
              type="button"
              className={`upgrade-card rarity-${card.rarity || 'common'}`}
              onClick={() => onSelectUpgrade(card)}
            >
              <span className="rarity-tag">{(card.rarity || 'common').toUpperCase()}</span>
              <span className="upgrade-icon" aria-hidden="true">
                {card.icon}
              </span>
              <h3>{card.name}</h3>
              <p>{card.description}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
