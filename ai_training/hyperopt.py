"""
Hyperparameter Optimization for Complaint Classification Models using Optuna.
"""

import optuna
import logging
from typing import Dict, Any
from ai_training.train import ComplaintTrainer, dataset_path
from ai_training.train import NAME_1
from pathlib import Path

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('hyperopt.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

def objective(trial: optuna.trial.Trial) -> float:
    """
    Optuna objective function for hyperparameter optimization.

    Args:
        trial: Optuna trial object

    Returns:
        Best evaluation metric (F1 score) for the given hyperparameters
    """
    # Sample hyperparameters
    learning_rate = trial.suggest_float("learning_rate", 1e-5, 5e-5, log=True)
    batch_size = trial.suggest_int("batch_size", 8, 32, step=8)
    epochs = trial.suggest_int("epochs", 2, 5)

    # Initialize trainer
    trainer = ComplaintTrainer(
        model_name="distilbert-base-uncased",
        dataset_path=dataset_path,
        output_dir="./models"
    )

    try:
        # Prepare data only once
        dataset_dict, train_df, val_df = trainer.prepare_data()

        # Train with sampled hyperparameters
        _, eval_results = trainer.train(
            dataset_dict,
            train_df,
            val_df,
            epochs=epochs,
            batch_size=batch_size,
            learning_rate=learning_rate
        )

        trial.set_user_attr("params", {
            "learning_rate": learning_rate,
            "batch_size": batch_size,
            "epochs": epochs
        })

        logger.info(f"Trial {trial.number} completed with value: {eval_results['eval_f1']}")
        return eval_results['eval_f1']

    except Exception as e:
        logger.error(f"Trial {trial.number} failed with error: {e}")
        return 0.0

def run_hyperparameter_optimization(
    n_trials: int = 20,
    sampler=None,
    pruner=None,
    timeout: int = None
) -> Dict[str, Any]:
    """
    Run hyperparameter optimization study.

    Args:
        n_trials: Number of trials to run
        sampler: Optuna samplers (defaults to default)
        pruner: Optuna pruner (defaults to None)
        timeout: Maximum time for optimization in seconds

    Returns:
        Dictionary with best parameters and best value
    """
    study_name = f"complaint_classification_optuna_{datetime.now().strftime('%Y%m%d')}"

    study = optuna.create_study(
        direction="maximize",
        study_name=study_name,
        sampler=sampler,
        pruner=pruner
    )

    logger.info(f"Starting hyperparameter optimization with {n_trials} trials")

    try:
        study.optimize(objective, n_trials=n_trials)
    except Exception as e:
        logger.error(f"Optimization study failed: {e}")
        raise e

    logger.info(f"Study completed. Number of finished trials: {len(study.trials)}")
    logger.info(f"Best trial value: {study.best_value}")
    logger.info(f"Best trial parameters: {study.best_params}")

    return {
        "best_params": study.best_params,
        "best_value": study.best_value,
        "all_trials": [
            {
                "value": trial.value,
                "params": trial.params,
                "state": trial.state_name
            }
            for trial in study.trials
        ]
    }

if __name__ == "__main__":
    import argparse
    from datetime import datetime

    parser = argparse.ArgumentParser(description="Run Hyperparameter Optimization")
    parser.add_argument("--n-trials", type=int, default=20, help="Number of optimization trials")
    parser.add_argument("--sampler", type=str, default=None, help="Sampler name to use")
    parser.add_argument("--pruner", type=str, default=None, help="Pruner name to use")
    parser.add_argument("--timeout", type=int, default=None, help="Timeout in seconds")

    args = parser.parse_args()

    result = run_hyperparameter_optimization(
        n_trials=args.n_trials,
        sampler=args.sampler,
        pruner=args.pruner,
        timeout=args.timeout
    )

    print("\n=== Hyperparameter Optimization Results ===")
    print(f"Best Value: {result['best_value']}")
    print(f"Best Parameters: {result['best_params']}")
    print(f"All Trials:")
    for i, trial_info in enumerate(result['all_trials']):
        print(f"  Trial {i+1}: Value={trial_info['value']}, State={trial_info['state']}")